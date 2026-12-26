"""Step 4: the bird numbers of d_bbs.json, from the files of the North American Breeding Bird Survey.

python survey.py SURVEY_FOLDER ROADS.json STRIP.json OUT.json

SURVEY_FOLDER  the 2026 release (doi.org/10.5066/P144YU3S) with 50-StopData.zip and States.zip unpacked: Weather.csv,
               SpeciesList.csv, 50-StopData/Fifty2.csv, States/Califor.csv
ROADS.json     the eight roads: line and 50 stops in meters (UTM 11N), height of each stop in feet
STRIP.json     what the satellite saw along the Tuolumne Grove road: share of each stop that burned hard in 2013

The numbers of the eight roads are whole counts of all mornings together, not averages. The pictures divide them by the
number of mornings, so that bars, lights, lists, and sentences all round once and in the same way. Only the three roads
that are compared with the burned one come as averages, with three decimals.

Owls, hawks, falcons, eagles, and every other bird the handbook gives no places for are not in KINDS, so nothing about
them is written, not even a number. The people who count are numbered 1, 2, 3 on each road. Their numbers in the survey
are not kept.
"""

import json
import re
import sys
from pathlib import Path

import pandas as pd

folder, roads_file, strip_file, out_file = map(Path, sys.argv[1:5])
STOPS = [f"Stop{i}" for i in range(1, 51)]
CALIFORNIA, STANDARD = 14, 101  # state, and one person counting by the rules
GROVE = 156
# Roads outside the Rim Fire to compare with. One person counted each of them from 2006 on, and satellite images show few
# sharp changes along them after 2013: at 7 of 50 stops of Wawona, 2 of Dardanelle, and 1 of Strawberry (check_roads.py)
OUTSIDE = [434, 422, 18]
FIRE = 2013  # burned in August, after that summer's count
# number of the route, name of the road, and the country it runs through
ROADS = {
    22: "Bass Lake", 422: "Wawona", 421: "Coulterville", 434: "Strawberry", GROVE: "Tuolumne Grove",
    18: "Dardanelle", 426: "Crestview", 96: "Bodie",
}  # fmt: skip
KINDS = [
    "Acorn Woodpecker", "Spotted Towhee", "Oak Titmouse", "Black-headed Grosbeak", "White-throated Swift",
    "Lesser Goldfinch", "California Scrub-Jay", "California Quail", "Wrentit",
    "Dark-eyed Junco", "Yellow-rumped Warbler", "Western Tanager", "Mountain Chickadee", "American Robin",
    "Western Wood-Pewee", "Steller's Jay", "Red-breasted Nuthatch", "Hermit Warbler", "Cassin's Vireo",
    "MacGillivray's Warbler", "Mountain Quail", "Lazuli Bunting", "Golden-crowned Kinglet",
    "Fox Sparrow", "Cassin's Finch", "Clark's Nutcracker", "White-crowned Sparrow", "Mountain Bluebird",
    "Green-tailed Towhee", "Brewer's Sparrow", "Sage Thrasher", "Brewer's Blackbird", "Rock Wren", "Pinyon Jay",
    # only in the picture of the burned road
    "Western Bluebird", "Northern Flicker",
]  # fmt: skip
# birds that lead on a road without having a picture of their own
ALSO = ["Cliff Swallow", "California Gull", "Dusky Flycatcher", "Cassin's Finch", "California Towhee"]
DIGITS = "0123456789abcdefghijklmnopqrstuvwxyz"


def read(path, **more):
    table = pd.read_csv(path, encoding="latin1", **more)
    table.columns = [c.strip() for c in table.columns]
    return table


def plain(name):
    """(Oregon Junco) Dark-eyed Junco -> Dark-eyed Junco"""
    return re.sub(r"^(\([^)]*\)|unid\.)\s*", "", name).split(" / ")[0] if "/" not in name else name


names = read(folder / "SpeciesList.csv").set_index("AOU")["English_Common_Name"]
weather = read(folder / "Weather.csv", dtype={"StateNum": int, "Route": int})
weather = weather[(weather.CountryNum == 840) & (weather.StateNum == CALIFORNIA) & (weather.RPID == STANDARD)]
weather = weather[weather.Route.isin(ROADS) & (weather.RunType == 1)].copy()
birds = read(folder / "50-StopData/Fifty2.csv", dtype={"StateNum": int, "Route": int})
birds = birds[(birds.StateNum == CALIFORNIA) & (birds.RPID == STANDARD) & birds.Route.isin(ROADS)]
birds = birds.merge(weather[["RouteDataID"]], on="RouteDataID").copy()
birds["kind"] = birds.AOU.map(names).map(plain)
whole = read(folder / "States/Califor.csv", dtype={"StateNum": int, "Route": int})
whole = whole[(whole.StateNum == CALIFORNIA) & (whole.RPID == STANDARD) & whole.Route.isin(ROADS)]
whole = whole.merge(weather[["RouteDataID"]], on="RouteDataID").copy()
whole["kind"] = whole.AOU.map(names).map(plain)
known = ~whole.AOU.map(names).str.contains(r"unid\.| / |hybrid", regex=True)


def totals(route):
    """Every morning on a road since 1966: year, species, birds, which person counted."""
    w = weather[weather.Route == route].sort_values("Year")
    people = {n: i + 1 for i, n in enumerate(dict.fromkeys(w.ObsN))}
    rows = whole[whole.Route == route]
    count = rows.groupby("Year").SpeciesTotal.sum()
    species = rows[known[rows.index]].groupby("Year").kind.nunique()
    return [[int(y), int(species[y]), int(count[y]), people[o]] for y, o in zip(w.Year, w.ObsN) if y in count]


roads, out = json.loads(roads_file.read_text()), {"birds": [k.replace("'", "’") for k in KINDS], "roads": []}
for route, name in ROADS.items():
    b = birds[birds.Route == route]
    runs = sorted(b.Year.unique())
    seen = b.groupby("kind")[STOPS].sum()
    history = totals(route)
    species = [s for y, s, *_ in history if y in runs]
    out["roads"].append(
        {
            "name": name,
            "ft": [round(v) for v in roads[f"{route:02d}" if route < 100 else str(route)]["ft"]],
            "runs": len(runs),
            "from": int(runs[0]),
            "to": int(runs[-1]),
            "since": history[0][0],
            "species": int(sum(species) / len(runs) + 0.5),  # a half rounds up, as in the pictures
            # birds counted at each stop on all these mornings together: of every kind, and of each kind
            "all": [int(v) for v in b[STOPS].sum()],
            "seen": {i: [int(v) for v in seen.loc[k]] for i, k in enumerate(KINDS[:34]) if k in seen.index},
            "top": [
                [k.replace("'", "’"), int(v)]
                for k, v in seen.sum(axis=1).sort_values(ascending=False).items()
                if k in KINDS or k in ALSO
            ][:3],
        }
    )

b = birds[birds.Route == GROVE]
w = weather[weather.Route == GROVE].set_index("Year").sort_index()
years = sorted(b.Year.unique())
order = {n: i + 1 for i, n in enumerate(dict.fromkeys(w.ObsN))}
clock = lambda v: f"{int(v) // 100}:{int(v) % 100:02d}"
out["grove"] = {
    "days": [
        [int(y), int(w.Month[y]), int(w.Day[y]), clock(w.StartTime[y]), clock(w.EndTime[y]), order[w.ObsN[y]]]
        for y in years
    ],
    "count": {},
    **json.loads(strip_file.read_text()),
}
SHOWN = [
    "Lazuli Bunting", "Mountain Quail", "Western Tanager", "Fox Sparrow",
    "Golden-crowned Kinglet", "Red-breasted Nuthatch", "Yellow-rumped Warbler", "Mountain Chickadee", "Wrentit",
    "Hermit Warbler", "Western Bluebird",
    "American Robin", "Steller's Jay", "Black-headed Grosbeak",
]  # fmt: skip


def outside(kind):
    """Birds of a kind on an average morning on the three roads outside the fire together, before and after it."""
    both = [0, 0]
    for route in OUTSIDE:
        mornings = weather[(weather.Route == route) & (weather.Year >= 2006)].Year
        rows = birds[(birds.Route == route) & (birds.kind == kind)].groupby("Year")[STOPS].sum().sum(axis=1)
        count = rows.reindex(sorted(mornings), fill_value=0)
        both[0] += count[count.index <= FIRE].mean()
        both[1] += count[count.index > FIRE].mean()
    return [round(v, 3) for v in both]


for k in SHOWN:
    t = b[b.kind == k].groupby("Year")[STOPS].sum().reindex(years, fill_value=0)
    if t.values.max() > 35:
        sys.exit(f"{k}: more than 35 at one stop")
    out["grove"]["count"][KINDS.index(k)] = "".join(DIGITS[v] for v in t.values.ravel())
out["grove"]["outside"] = {KINDS.index(k): outside(k) for k in SHOWN}
out["ears"] = {"grove": totals(GROVE), "bass": totals(22)}
out_file.write_text(json.dumps(out, separators=(",", ":"), ensure_ascii=False))
print(out_file.stat().st_size, "bytes")
