"""Make d_inat.json, the data behind the sightings map on every species card.

  python3 build_data.py CARDS_JSON TAXA_CSV_GZ OBSERVATIONS_TSV GRIDS_JSON UNTIL OUTPUT

  CARDS_JSON        from:  node cards.mjs WORKING_FILES > cards.json
  TAXA_CSV_GZ       https://inaturalist-open-data.s3.amazonaws.com/taxa.csv.gz
  OBSERVATIONS_TSV  the rows of observations.csv.gz around the park, from fetch.sh
  GRIDS_JSON        working_files_v3/data/d_grids.json (the park boundary)
  UNTIL             the month of the snapshot in words, for example "November 2026"

Rules built in:
  * Only research-grade sightings inside the park boundary.
  * iNaturalist blurs the places of sensitive species and of people who ask for it. Those rows carry an accuracy of many
    kilometers. Everything vaguer than 1 km is dropped, so no blurred place is drawn as if it were real.
  * Species in HIDDEN and NEVER (species.py) are left out before anything is counted.
  * Only squares, counts, months and years are kept. No observer, no exact date, no record id.
"""

import collections
import gzip
import json
import re
import sys
import unicodedata

from species import COARSE, HIDDEN, NEVER, TAXA

X0, Y1, WIDE, TALL = 242500, 4231000, 62, 81  # the handbook map's corner in UTM zone 11 (meters), and its size in km
VAGUE = 1000  # meters


def utm11(lat, lon):
    import math

    a, f, k0 = 6378137.0, 1 / 298.257222101, 0.9996
    e2 = f * (2 - f)
    ep2 = e2 / (1 - e2)
    la = math.radians(lat)
    n = a / math.sqrt(1 - e2 * math.sin(la) ** 2)
    t, c = math.tan(la) ** 2, ep2 * math.cos(la) ** 2
    A = math.cos(la) * math.radians(lon + 117)
    m = a * (
        (1 - e2 / 4 - 3 * e2**2 / 64 - 5 * e2**3 / 256) * la
        - (3 * e2 / 8 + 3 * e2**2 / 32 + 45 * e2**3 / 1024) * math.sin(2 * la)
        + (15 * e2**2 / 256 + 45 * e2**3 / 1024) * math.sin(4 * la)
        - (35 * e2**3 / 3072) * math.sin(6 * la)
    )
    x = k0 * n * (A + (1 - t + c) * A**3 / 6 + (5 - 18 * t + t**2 + 72 * c - 58 * ep2) * A**5 / 120) + 500000
    y = k0 * (m + n * math.tan(la) * (A**2 / 2 + (5 - t + 9 * c + 4 * c**2) * A**4 / 24 + (61 - 58 * t + t**2 + 600 * c - 330 * ep2) * A**6 / 720))
    return x, y


def slug(name):  # the same as slug() in app/src/field/cards.js
    s = "".join(ch for ch in unicodedata.normalize("NFD", name.lower()) if not "\u0300" <= ch <= "\u036f")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def inside(rings, x, y):
    odd = False
    for r in rings:
        j = len(r) - 2
        for i in range(0, len(r), 2):
            if (r[i + 1] > y) != (r[j + 1] > y) and x < (r[j] - r[i]) * (y - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]:
                odd = not odd
            j = i
    return odd


def main(cards_file, taxa_file, rows_file, grids_file, until, output):
    cards = json.load(open(cards_file))
    plan = {}  # card -> (page, [(label, names)])
    for page, name, science, _ in cards:
        if name in HIDDEN:
            continue
        kinds = TAXA.get(name, [(name, [science])] if science else [])
        if kinds:
            plan[name] = (page, kinds)
    wanted = set(NEVER) | {n for _, kinds in plan.values() for _, names in kinds for n in names}

    ancestry, named = {}, collections.defaultdict(list)
    with gzip.open(taxa_file, "rt") as f:
        next(f)
        for line in f:
            i, line_of, _, rank, name, active = line.rstrip("\n").split("\t")
            ancestry[i] = line_of
            if name in wanted and active == "true":
                named[name].append((i, rank))

    def ids(name, page):
        """Every taxon of that name in the right kingdom (Plecoptera is an order of stoneflies and a genus of moths)."""
        kingdoms = {"47126", "47170", "48222", "47686"} if page in ("plants", "forest") else {"1"}
        found = [(i, r) for i, r in named[name] if i in kingdoms or kingdoms & set(ancestry[i].split("/"))]
        if name in ("Plecoptera",):
            found = [q for q in found if q[1] == "order"]
        return sorted(found, key=lambda q: (len(ancestry[q[0]]), q[0]))

    of = collections.defaultdict(list)  # taxon -> [(card, which kind)]
    link, missing = {}, []
    for card, (page, kinds) in plan.items():
        for n, (_, names) in enumerate(kinds):
            got = [q for name in names for q in ids(name, page)]
            if not got:
                missing.append((card, names))
            for i, rank in got:
                of[i].append((card, n))
                link.setdefault(card, i)
    never = {i for name in NEVER for i, _ in named[name]}
    print("names not found:", missing)

    rings = json.load(open(grids_file))["bnd"]
    cells = {card: [collections.Counter() for _ in kinds] for card, (_, kinds) in plan.items()}
    months = {card: [0] * 12 for card in plan}
    years = collections.defaultdict(set)
    tally = collections.Counter()
    memo = {}
    for line in open(rows_file):
        _, _, lat, lon, vague, taxon, grade, day, *_ = line.rstrip("\n").split("\t")
        if grade != "research" or not taxon:
            continue
        x, y = utm11(float(lat), float(lon))
        x, y = x - X0, Y1 - y
        # y counts from the north, like the map. The border counts from the south
        if not (0 <= x < WIDE * 1000 and 0 <= y < TALL * 1000 and inside(rings, x, TALL * 1000 - y)):
            continue
        tally["research grade in the park"] += 1
        if vague and float(vague) > VAGUE:
            tally["too vague or blurred"] += 1
            continue
        if taxon not in memo:
            up = [taxon, *reversed(ancestry.get(taxon, "").split("/"))]
            hits = {}
            if not never & set(up):
                for i in up:  # the closest name wins, so a petaltail is not also "another dragonfly"
                    for card, n in of.get(i, ()):
                        hits.setdefault(card, n)
            memo[taxon] = hits
        if memo[taxon]:
            tally["on a card"] += 1
        for card, n in memo[taxon].items():
            size = 1000 if card in COARSE else 200
            cells[card][n][int(y // size) * (WIDE * 1000 // size) + int(x // size)] += 1
            if len(day) >= 7:
                months[card][int(day[5:7]) - 1] += 1
                years[card].add(int(day[:4]))

    sp = {}
    for card, (_, kinds) in plan.items():
        each = [sum(c.values()) for c in cells[card]]
        entry = {"n": sum(each)}
        if entry["n"]:
            runs = []
            for c in cells[card]:
                run, last = [], 0
                for at in sorted(c):
                    run += [at - last, c[at]]
                    last = at
                runs.append(run)
            entry |= {"l": [k[0] for k in kinds], "k": each, "t": int(link[card]), "d": runs, "m": months[card], "y": [min(years[card]), max(years[card])]}
            if card in COARSE:
                entry["c"] = 1
        sp[slug(card)] = entry
    hidden = {slug(card): why for card, why in HIDDEN.items()}
    json.dump({"until": until, "hidden": hidden, "sp": sp}, open(output, "w"), separators=(",", ":"), ensure_ascii=False)
    print(dict(tally))
    print(len(cards), "cards:", sum(1 for s in sp.values() if s["n"]), "with a map,", sum(1 for s in sp.values() if not s["n"]), "without a sighting,", len(hidden), "hidden")
    print("no sightings:", [k for k, s in sp.items() if not s["n"]])
    top = collections.Counter({k: s["n"] for k, s in sp.items()})
    print(top.most_common(12))


if __name__ == "__main__":
    if len(sys.argv) != 7:
        sys.exit(__doc__)
    main(*sys.argv[1:])
