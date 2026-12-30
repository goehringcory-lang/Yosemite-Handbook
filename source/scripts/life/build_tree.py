"""Make the tree of life:  build_tree.py TAXA.csv.gz CARDS.json

TAXA   taxa.csv.gz of the iNaturalist Open Dataset, https://inaturalist-open-data.s3.amazonaws.com/taxa.csv.gz
CARDS  what scripts/inat/cards.mjs prints

The species that no card is about come from species_seen.csv and branches_seen.csv (species_seen.py).

It writes data/d_tree.json, {"d": packed}. Unpacked, one branch is
    [scientific name, plain name, one line, [cards about the whole branch], [branches], the card whose photograph stands for it]
and the last part is there only for a card about a whole genus or a larger group, such as the willows.
A species on a card is [scientific name, common name, card]. A species without one is
    [scientific name, common name, number on iNaturalist, 1 if a sighting is confirmed, a card that names it with others]
The depth says the rank: kingdom, phylum, class, order, family, genus, species.

The order of the branches is the order of iNaturalist's snapshot of November 27, 2026. A scientific name stays as it stands on the
card, also where iNaturalist has since moved the species to another genus.
"""

import base64
import csv
import gzip
import json
import sys
import zlib
from pathlib import Path

from cards_in_tree import ALSO, GROUPS, LEAVES
from names import BIG, SMALL

HERE = Path(__file__).resolve().parent
RANKS = ["kingdom", "phylum", "class", "order", "family", "genus", "species"]
# names the table does not have, and a name that also belongs to an insect: where to look instead
INSTEAD = {
    "Thomomys monticola": "Thomomys bottae",
    "Erythranthe pulchella": "Erythranthe filicaulis",
    "Strix nebulosa yosemitensis": "Strix nebulosa",
}
NONE = "?"  # a rank that iNaturalist leaves open
KINGDOM = {"Alectoria": "Fungi", "Salix": "Plantae"}
# the order in which the first branches stand
FIRST = [
    "Animalia", "Plantae", "Fungi", "Chordata", "Arthropoda", "Mollusca", "Tracheophyta", "Bryophyta", "Chlorophyta",
    "Protozoa", "Bacteria", "Viruses", "Mammalia", "Aves", "Reptilia", "Amphibia", "Actinopterygii", "Insecta", "Arachnida", "Pinopsida", "Magnoliopsida", "Liliopsida",
]  # fmt: skip


def read_table(path, names):
    """The rows of these names, and the rank and name of every branch above them."""
    rows, above = {}, {}
    with gzip.open(path, "rt") as f:
        next(f)
        for line in f:
            number, ancestry, _, rank, name, active = line.rstrip("\n").split("\t")
            if rank in RANKS[:-1]:
                above[number] = (rank, name)
            if name in names:
                rows.setdefault(name, []).append((number, active != "true", rank, ancestry))
    return rows, above


def line_of(name, rows, above, number=None):
    """The branches from the kingdom down to this name. number: the one row that is meant"""
    found = []
    for row, old, rank, ancestry in rows[INSTEAD.get(name, name)]:
        path = [above[n] for n in ancestry.split("/") if n in above]
        if number:
            if row == number:
                by_rank = dict(path)
                return [by_rank.get(r, NONE) for r in RANKS[:-1]] + [name]
            continue
        if not path or path[0][1] != KINGDOM.get(name, path[0][1]):
            continue
        found.append((rank not in RANKS + ["subspecies", "variety"], old, rank, path))
    _, _, rank, path = min(found, key=lambda f: f[:2])
    path = [n for _, n in path]
    if rank in RANKS[:-1]:
        return path + [name]
    return path[:5] + [name.split()[0], name]


def main(table, cards):
    leaves, groups = [], []
    for _, card, latin, _ in json.load(open(cards)):
        if card in GROUPS:
            groups.append((GROUPS[card], card))
        else:
            leaves += [(plain, name, card) for plain, name in LEAVES.get(card, [(card, latin)])]
    more = list(csv.DictReader(open(HERE / "species_seen.csv")))
    common = {r["name"]: r["common"] for r in csv.DictReader(open(HERE / "branches_seen.csv"))}
    rows, above = read_table(table, {INSTEAD.get(n, n) for _, n, _ in leaves} | {r["name"] for r in more})
    root = {"kids": {}, "cards": []}
    everywhere = {}
    for plain, name, card in leaves:
        node = root
        path = line_of(name, rows, above)
        for latin in path:
            node = node["kids"].setdefault(latin, {"kids": {}, "cards": [], "tip": None})
            everywhere.setdefault(latin, node)
            assert everywhere[latin] is node, f"{latin} stands in two places"
        node["tip"] = (plain, card)
    for q in more:
        node = root
        path = line_of(q["name"], rows, above, q["number"])
        for i, latin in enumerate(path):
            node = node["kids"].setdefault(latin, {"kids": {}, "cards": [], "tip": None})
            if latin != NONE:
                everywhere.setdefault("/".join(path[: i + 1]) if i == 6 else latin, node)
                assert i == 6 or everywhere[latin] is node, f"{latin} stands in two places"
        assert not node["tip"], f"{latin} has a card"
        node["seen"] = [latin, q["common"] if q["common"] != latin else "", int(q["number"]), int(q["confirmed"])]
        if latin in ALSO:
            node["seen"].append(ALSO[latin])
    for latin, card in groups:
        everywhere.setdefault(latin, None)
        assert everywhere[latin], f"no branch {latin} for {card}"
        everywhere[latin]["cards"].append(card)

    missing = []

    def written(latin, node, depth):
        plain, line = "", ""
        if "seen" in node:
            return node["seen"]
        if node["tip"] and not node["kids"]:
            return [latin, node["tip"][0], node["tip"][1]]
        if latin in BIG:
            plain, line = BIG[latin]
        elif latin == NONE:
            latin, plain = "", f"No {RANKS[depth]} named yet"
        elif latin in SMALL or common.get(latin):
            plain = SMALL.get(latin) or common[latin]
        elif depth < 3 or carded(node) and (depth < 5 or len(node["kids"]) > 1):
            missing.append(latin)
        # first what has cards, then the larger branches; species in the order in which they are seen most often
        kids = sorted(
            node["kids"].items(), key=lambda q: (FIRST.index(q[0]) if q[0] in FIRST else 99, -carded(q[1]), -size(q[1]))
        )
        kids = [written(k, v, depth + 1) for k, v in kids]
        # a card about a whole genus that has other species below it, such as the lupines, belongs to the branch
        if node["tip"]:
            return [latin, plain or node["tip"][0], line, node["cards"] + [node["tip"][1]], kids, node["tip"][1]]
        return [latin, plain, line, node["cards"], kids]

    def carded(node):
        return bool(node["tip"]) + sum(carded(k) for k in node["kids"].values())

    def size(node):
        return sum(size(k) for k in node["kids"].values()) or 1

    tree = [written(k, v, 0) for k, v in sorted(root["kids"].items(), key=lambda q: FIRST.index(q[0]))]
    unused = (set(BIG) | set(SMALL)) - set(everywhere)
    if missing or unused:
        sys.exit(f"without a plain name: {missing}\nnames that no branch uses: {sorted(unused)}")
    text = json.dumps(tree, ensure_ascii=False, separators=(",", ":"))
    packed = base64.b64encode(zlib.compress(text.encode(), 9)).decode()
    (HERE.parents[1] / "data" / "d_tree.json").write_text(json.dumps({"d": packed}, separators=(",", ":")) + "\n")
    print(f"{len(leaves)} tips with a card, {len(more)} species without one, {len(groups)} cards about a whole branch")
    print(f"{len(text) / 1e3:.0f} kB, packed {len(packed) / 1e3:.0f} kB")


if __name__ == "__main__":
    main(*sys.argv[1:])
