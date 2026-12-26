"""Turns the tables of the weed surveys of 1998 and 1999 into data/d_weeds.json.

    python3 build_data.py <folder with the unpacked tables> <folder for d_weeds.json>

The tables come from the US Geological Survey and the National Park Service (Gerlach and others, Open-File Report 02-170).
The folder is the unpacked archive AlienPlantSpeciesAssessment-YOSE.7z; VOLUNT.csv is only in the archive.

What it does
- Joins the area surveys and the road and trail surveys. The routes of 1998 are in both tables.
- Leaves out plants that are native to California, plants known only to genus, the five plots outside campgrounds, and two
  places without any record (65 and 110; the printed report leaves them out as well).
- Puts the four second visits with their first (the readme names them: 35 with 1, 47 with 16, 62 with 15, 63 with 19).
- Never copies the names of the people who made the surveys or pulled the weeds.
"""

import json
import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd

from names import AREAS, PLACES, PLANTS, SPOTS

TABLES, OUT = Path(sys.argv[1]), Path(sys.argv[2])


def table(name, columns):
    return pd.read_csv(TABLES / f"{name}.csv", header=None, names=columns, encoding="latin-1")


site = table(
    "SITE",
    "SITENUM LOCATION DESCRIP DIRECTIONS METHOD DISTURB DATE QUAD COUNTY OBS1 OBS2 X83 Y83 X27 Y27 ZONE PREC SRC COORD WP "
    "ASPECT SLOPE ELEV GPSELEV PIC DIST PATCH HOLLAND VEGASSOC VEGNAME PHENOL TYPE SURVEY SUBSAMPLE NOTES".split(),
).set_index("SITENUM")
area = table("AREA_SURVEYS", ["SITENUM", "CODE", "NAME", "COLL", "ABUND", "DISTRIB"] + [f"S{i}" for i in range(10)])
line = table("LINEAR_SURVEYS", ["SITENUM", "SEC", "CODE", "NAME", "COLL"])
pulled = table("VOLUNT", ["ID", "PLACE", "DATE", "COMMON", "SHORT", "NAME", "N", "WHO"]).drop(columns="WHO")

# ---------- the plants
SPELLING = {
    "Bromus hordeaceous": "Bromus hordeaceus",
    "Rubus lacinatus": "Rubus laciniatus",
    "Cordylanthus rigidis": "Cordylanthus rigidus",
}
NATIVE = {  # recorded as well, and native to the park
    "Microseris nutans",
    "Agrostis exarata",
    "Cordylanthus rigidus",
    "Gayophytum diffusum",
    "Bromus carinatus",
    "Vitis californica",
    "Conyza canadensis",
    "Elymus elymoides",
    "Gnaphalium palustre",
}


def plant(name):
    """Genus and species, spelled one way. None for a native plant, or one known only to genus."""
    words = re.sub(r"\s+", " ", str(name).split("\r")[0].split("\n")[0]).strip().split(" ")
    if "pubescens" in str(name):  # the native variety of Virginia pepperweed
        return None
    name = SPELLING.get(" ".join(words[:2]), " ".join(words[:2]))
    if name in PLANTS:
        return name
    assert name in NATIVE or name.endswith("sp.") or name in ("Unknown", "nan"), name
    return None


# ---------- what grew where. How many plants: 1 fewer than 10, 2 to 100, 3 to 1,000, 4 to 10,000, 5 more; 0 not counted
AGAIN = {35: 1, 47: 16, 62: 15, 63: 19}
found = {}
for t in (area, line):
    for r in t.itertuples():
        name, place = plant(r.NAME), AGAIN.get(int(r.SITENUM), int(r.SITENUM))
        if not name:
            continue
        many = getattr(r, "ABUND", 0)
        many = int(many) if many == many and many > 0 else 0
        at = found.setdefault(place, {})
        at[name] = max(at.get(name, 0), many)

PART = {n: i for i, (_, _, inside, *_) in enumerate(AREAS) for n in inside}
assert set(PART) == set(PLACES)
KIND = {"Campground": 0, "Corral": 1, "Development": 2, "Road": 3, "Trail": 4}
# the printed report gives these two at the lower end of the trail
LOWER_END = {18: (28.24, 51.53, 3960), 6: (23.35, 53.47, 4035)}
rows = []
for n, name in PLACES.items():
    s = site.loc[n]
    x, z, feet = (s.X83 - 242500) / 1000, (4231000 - s.Y83) / 1000, s.GPSELEV
    if n in LOWER_END:
        x, z, feet = LOWER_END[n]
    years = {int(re.search(r"/(\d{4}) ", site.loc[m].DATE)[1]) for m in [n] + [k for k, v in AGAIN.items() if v == n]}
    rows.append([n, name, KIND[s.PATCH], round(x, 2), round(z, 2), int(feet), sorted(years), found.get(n, {})])
rows.sort(key=lambda r: (r[5], r[0]))

number = {name: sum(name in r[7] for r in rows) for name in PLANTS}
order = sorted(PLANTS, key=lambda n: (-number[n], PLANTS[n][0]))
rank = {name: i for i, name in enumerate(order)}


# ---------- one flower head for each place. The places in the Valley stand close together, so the heads are pushed apart in
# space, like a bunch of flowers, until none covers another
def bunch(rows, turns=900):
    foot = np.array([[r[3], 0.0, r[4]] for r in rows])
    size = np.array([radius(len(r[7])) for r in rows])
    rng = np.random.default_rng(4)
    at = foot + np.c_[rng.normal(0, 0.2, len(rows)), 1.6 + size, rng.normal(0, 0.2, len(rows))]
    home = foot + np.c_[np.zeros(len(rows)), 1.6 + size, np.zeros(len(rows))]
    for step in range(turns):
        gap = at[:, None] - at[None]
        far = np.linalg.norm(gap, axis=2) + np.eye(len(rows)) * 99
        need = (size[:, None] + size[None]) * 1.08
        push = np.clip(need - far, 0, None)[..., None] * gap / far[..., None]
        at += 0.32 * push.sum(1) + 0.012 * (home - at)
        at[:, 1] = np.maximum(at[:, 1], 0.9 + size)
    return at - foot


def radius(kinds):  # km on the map
    return 0.34 + 0.155 * np.sqrt(kinds)


lift = bunch(rows)


# ---------- one large head for each part of the park, for the view of the whole park. It is seen from the west, from 40
# degrees above the ground: to the right is south, and up on the screen is up or east. The heads move apart on that screen
def spread(turns=3000):
    foot, size = [], []
    for name, (x, z), inside, *_ in AREAS:
        here = [r for r in rows if r[0] in inside]
        kinds = len(set().union(*(r[7] for r in here)))
        foot.append([x, sum(r[5] for r in here) / len(here) * 0.3048 / 1000 * 1.35, z])
        size.append(0.4 * np.sqrt(kinds))
    foot, size = np.array(foot), np.array(size)
    a = np.radians(40)
    screen = np.c_[foot[:, 2], foot[:, 1] * np.cos(a) + foot[:, 0] * np.sin(a)]  # to the right, up
    home = screen + np.c_[[row[4] for row in AREAS], (1.6 + 1.15 * size) * np.cos(a)]
    at = home.copy()
    for _ in range(turns):
        gap = at[:, None] - at[None]
        gap[..., 1] *= 0.8  # more room above and below, where the names stand
        far = np.linalg.norm(gap, axis=2) + np.eye(len(foot)) * 99
        need = size[:, None] + size[None] + 0.7
        push = np.clip(need - far, 0, None)[..., None] * gap / far[..., None]
        at += 0.2 * push.sum(1) + 0.01 * (home - at)
        at[:, 0] = np.minimum(at[:, 0], 79.3 - size)  # not over the right edge of the map
        at[:, 1] = np.maximum(at[:, 1], screen[:, 1] + (0.8 + size) * np.cos(a))
    move = at - screen
    return np.c_[np.zeros(len(foot)), move[:, 1] / np.cos(a), move[:, 0]]


heads = spread()

# ---------- the log of 1998: what volunteers pulled or cut, day by day
WRITTEN = {  # as the log has them: the same plant in our list, or its common name and the color of its flower
    "Brassica Nigra": "Brassica nigra",
    "Digitaria purpurea": "Digitalis purpurea",  # written for foxglove; no such crabgrass exists
    "Chenopodium pumilo": ("Clammy goosefoot", "n"),
    "Xanthium strumarium": ("Cocklebur", "n"),
    "Dipsacus fullonum": ("Teasel", "p"),
    "Picris echioides": ("Bristly oxtongue", "y"),
    "Sunflower": ("Sunflower", "y"),
    "Lepidium sp.": "Lepidium virginicum",
    "Medicago sp.": ("Burclover or medick", "y"),
}

more, log = {}, []
for r in pulled.itertuples():
    name = str(r.NAME).strip()
    name = WRITTEN.get(name, name)
    if isinstance(name, tuple):
        k = more.setdefault(name, len(order) + len(more))
    elif name in rank:
        k = rank[name]
    else:
        assert name == "nan", name
        k = -1
    m, d = map(int, re.match(r"(\d+)/(\d+)/", r.DATE).groups())
    # slips of the pen, read from the entries before and after: May 11 for August 11, and May 8 for August 5. Two entries
    # have a wrong year (1999 and 1908); all of the log is from 1998
    m, d = {115: (8, 11), 210: (8, 5)}.get(r.ID, (m, d))
    spot = str(r.PLACE).strip()
    log.append([m, d, SPOTS.get(spot, spot), k, int(r.N)])

out = {
    "w": [[PLANTS[n][0], n, PLANTS[n][1]] for n in order] + [[n, "", c] for n, c in more],
    "p": [
        [name, kind, x, z, feet, years, sum(([rank[k], v] for k, v in sorted(f.items(), key=lambda q: rank[q[0]])), [])]
        + [[round(float(v), 2) for v in up], PART[n]]
        for (n, name, kind, x, z, feet, years, f), up in zip(rows, lift)
    ],
    "a": [[name, *at, [round(float(v), 2) for v in up], side] for (name, at, _, side, _), up in zip(AREAS, heads)],
    "v": log,
}
OUT.mkdir(parents=True, exist_ok=True)
text = json.dumps(out, ensure_ascii=False, separators=(",", ":"))
(OUT / "d_weeds.json").write_text(text)

print(f"{len(order)} kinds of plants at {len(rows)} places, {sum(len(r[7]) for r in rows)} pairs, {len(text):,} bytes")
print("without any:", [r[1] for r in rows if not r[7]])
print("removed in 1998:", sum(r[4] for r in log), "plants,", len(log), "entries")
