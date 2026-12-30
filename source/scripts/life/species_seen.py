"""The species of Yosemite on iNaturalist that no card is about:

    species_seen.py TAXA.csv.gz SIERRA.tsv NAMES.csv CARDS.json

TAXA    taxa.csv.gz of the iNaturalist Open Dataset, and
SIERRA  its sightings around the park. Both are copied by scripts/inat/fetch.sh.
NAMES   the common names of iNaturalist: taxon.csv from the Python package naturtag (0.9.2, taxonomy of March 2026)
CARDS   what scripts/inat/cards.mjs prints

It writes two files beside this one:
    species_seen.csv   number on iNaturalist, scientific name, common name, whether a sighting is confirmed ("research grade":
                       others have agreed with the identification). The species seen most often stand first.
    branches_seen.csv  the common names of the families, genera and so on above them

The open dataset holds the sightings that have a photograph under an open license. It leaves out plants and animals that were
planted or kept. A sighting counts when the park holds the whole circle in which it may have been made. iNaturalist widens
that circle to many miles for species at risk, so a species that is known only from such sightings is left out, unless a card
is about it. No place and no number of sightings is kept.
"""

import collections
import csv
import gzip
import json
import math
import sys
from pathlib import Path

RANKS = ["kingdom", "phylum", "class", "order", "family", "genus"]
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "inat"))

import build_data as park  # noqa: E402
from cards_in_tree import LEAVES, SAME  # noqa: E402
from plain_names import plain  # noqa: E402


def read_taxa(path):
    taxa = {}
    with gzip.open(path, "rt") as f:
        next(f)
        for line in f:
            number, ancestry, _, rank, name, _ = line.rstrip("\n").split("\t")
            taxa[number] = (ancestry.split("/"), rank, name)
    return taxa


def held(rings, lat, lon, vague):
    """Whether the park holds the point and the whole circle around it."""
    x, y = park.utm11(lat, lon)
    x, y = x - park.X0, park.Y1 - y
    points = [(x, y)]
    if vague:
        points += [(x + vague * math.cos(a * math.pi / 8), y + vague * math.sin(a * math.pi / 8)) for a in range(16)]
    return all(
        0 <= px < park.WIDE * 1000 and 0 <= py < park.TALL * 1000 and park.inside(rings, px, park.TALL * 1000 - py)
        for px, py in points
    )


def main(table, sightings, names, cards):
    taxa = read_taxa(table)
    rings = json.loads((HERE.parents[1] / "data" / "d_grids.json").read_text())["bnd"]
    seen, blurred = collections.defaultdict(collections.Counter), set()
    for line in open(sightings):
        _, _, lat, lon, vague, number, grade, *_ = line.rstrip("\n").split("\t")
        if grade == "casual" or number not in taxa:
            continue
        ancestry, rank, _ = taxa[number]
        species = (
            number if rank == "species" else next((a for a in ancestry if a in taxa and taxa[a][1] == "species"), None)
        )
        if not species:
            continue
        vague = float(vague or 0)
        if held(rings, float(lat), float(lon), vague if vague > 1000 else 0):
            seen[species][grade] += 1
        elif held(rings, float(lat), float(lon), 0):
            blurred.add(species)
    carded = set()
    for _, card, latin, _ in json.load(open(cards)):
        carded |= {" ".join(name.split()[:2]) for _, name in LEAVES.get(card, [(card, latin or "")])}
    common = {r["id"]: r["preferred_common_name"] for r in csv.DictReader(open(names))}

    def has_card(number):
        name = taxa[number][2]
        return SAME.get(name, name) in carded

    left_out = sorted(taxa[n][2] for n in blurred - set(seen) if not has_card(n))
    rows = [n for n in sorted(seen, key=lambda n: (-seen[n].total(), taxa[n][2])) if not has_card(n)]
    above = {a for n in rows for a in taxa[n][0] if a in taxa and taxa[a][1] in RANKS}
    birds = next(a for a in above if taxa[a][2] == "Aves")
    with open(HERE / "species_seen.csv", "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["number", "name", "common", "confirmed"])
        for n in rows:
            name = taxa[n][2]
            w.writerow([n, name, plain(name, common.get(n), birds in taxa[n][0]), int(seen[n]["research"] > 0)])
    with open(HERE / "branches_seen.csv", "w", newline="") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["name", "common"])
        w.writerows(sorted((taxa[a][2], plain(taxa[a][2], common.get(a), branch=True)) for a in above))
    sure = sum(seen[n]["research"] > 0 for n in rows)
    print(f"{len(seen)} species in the park, {len(seen) - len(rows)} of them on cards")
    print(f"{len(rows)} without a card: {sure} confirmed, {len(rows) - sure} not yet")
    print(f"{len(left_out)} left out because their place is too vague")
    return left_out


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    main(*sys.argv[1:])
