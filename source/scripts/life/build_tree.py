"""Make the tree of life of the species cards:  build_tree.py TAXA.csv.gz CARDS.json OUT.json

TAXA   taxa.csv.gz of the iNaturalist Open Dataset, https://inaturalist-open-data.s3.amazonaws.com/taxa.csv.gz
CARDS  what scripts/inat/cards.mjs prints
OUT    app/src/life/tree.json: one branch is [scientific name, plain name, one line, [cards about the whole branch], [branches]],
       and a tip has the name of its card in place of the branches. The depth says the rank: kingdom, phylum, class, order,
       family, genus, species.

The order of the branches is the order of iNaturalist's snapshot of November 27, 2026. A scientific name stays as it stands on the
card, also where iNaturalist has since moved the species to another genus.
"""

import gzip
import json
import sys

from cards_in_tree import GROUPS, LEAVES
from names import BIG, SMALL

RANKS = ["kingdom", "phylum", "class", "order", "family", "genus", "species"]
# names the table does not have, and a name that also belongs to an insect: where to look instead
INSTEAD = {
    "Thomomys monticola": "Thomomys bottae",
    "Erythranthe pulchella": "Erythranthe filicaulis",
    "Strix nebulosa yosemitensis": "Strix nebulosa",
}
KINGDOM = {"Alectoria": "Fungi", "Salix": "Plantae"}
# the order in which the first branches stand
FIRST = [
    "Animalia", "Plantae", "Fungi", "Chordata", "Arthropoda", "Mollusca", "Tracheophyta", "Bryophyta", "Chlorophyta",
    "Mammalia", "Aves", "Reptilia", "Amphibia", "Actinopterygii", "Insecta", "Arachnida", "Pinopsida", "Magnoliopsida", "Liliopsida",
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
                rows.setdefault(name, []).append((active != "true", rank, ancestry))
    return rows, above


def line_of(name, rows, above):
    """The branches from the kingdom down to this name."""
    found = []
    for old, rank, ancestry in rows[INSTEAD.get(name, name)]:
        path = [above[n] for n in ancestry.split("/") if n in above]
        if not path or path[0][1] != KINGDOM.get(name, path[0][1]):
            continue
        found.append((rank not in RANKS + ["subspecies", "variety"], old, rank, path))
    _, _, rank, path = min(found, key=lambda f: f[:2])
    path = [n for _, n in path]
    if rank in RANKS[:-1]:
        return path + [name]
    return path[:5] + [name.split()[0], name]


def main(table, cards, out):
    leaves, groups = [], []
    for _, card, latin, _ in json.load(open(cards)):
        if card in GROUPS:
            groups.append((GROUPS[card], card))
        else:
            leaves += [(plain, name, card) for plain, name in LEAVES.get(card, [(card, latin)])]
    rows, above = read_table(table, {INSTEAD.get(n, n) for _, n, _ in leaves})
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
    for latin, card in groups:
        everywhere.setdefault(latin, None)
        assert everywhere[latin], f"no branch {latin} for {card}"
        everywhere[latin]["cards"].append(card)

    missing = []

    def written(latin, node, depth):
        plain, line = "", ""
        if node["tip"] and not node["kids"]:
            return [latin, node["tip"][0], node["tip"][1]]
        if latin in BIG:
            plain, line = BIG[latin]
        elif latin in SMALL:
            plain = SMALL[latin]
        elif depth < 5 or len(node["kids"]) > 1:
            missing.append(latin)
        # a card about a whole genus that has other cards below it, such as the lupines, belongs to the branch
        own = node["cards"] + ([node["tip"][1]] if node["tip"] else [])
        kids = sorted(node["kids"].items(), key=lambda q: (FIRST.index(q[0]) if q[0] in FIRST else 99, -size(q[1])))
        return [latin, plain, line, own, [written(k, v, depth + 1) for k, v in kids]]

    def size(node):
        return sum(size(k) for k in node["kids"].values()) or 1

    tree = [written(k, v, 0) for k, v in sorted(root["kids"].items(), key=lambda q: FIRST.index(q[0]))]
    unused = (set(BIG) | set(SMALL)) - set(everywhere)
    if missing or unused:
        sys.exit(f"without a plain name: {missing}\nnames that no branch uses: {sorted(unused)}")
    with open(out, "w") as f:
        json.dump(tree, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    print(f"{len(leaves)} tips, {len(everywhere) - len(leaves)} branches, {len(groups)} cards about a whole branch")


if __name__ == "__main__":
    main(*sys.argv[1:])
