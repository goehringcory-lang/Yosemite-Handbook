"""Which birds changed more on the burned road than on three roads outside the Rim Fire? The table in the research notes.

python compare.py SURVEY_FOLDER [LAST_YEAR]

SURVEY_FOLDER as in survey.py, which also explains the choice of the roads. Only the years since 2006 are compared: from
then on, each of the four roads was counted by one person the whole time. Two of the roads were last counted in 2019, so
the comparison should also be made with 2019 as LAST_YEAR.

For each bird: birds on an average morning before and after the fire, at stops 8 to 50 of the Tuolumne Grove road (inside
the burned area) and on the three other roads together. Then the ratio of the two changes, with its 95% interval, from a
Poisson regression with a scale for extra spread: count ~ road + after the fire + after the fire on the burned road.
An interval that includes 1 means the survey cannot tell the burned road from the others.
"""

import re
import sys
from pathlib import Path

import numpy as np
import pandas as pd

folder, last = Path(sys.argv[1]), int(sys.argv[2]) if len(sys.argv) > 2 else 2025
STOPS = [f"Stop{i}" for i in range(1, 51)]
GROVE, OUTSIDE, FIRE, SINCE = 156, [434, 422, 18], 2013, 2006
BIRDS = [
    "Lazuli Bunting", "Mountain Quail", "Western Tanager", "Fox Sparrow",
    "Golden-crowned Kinglet", "Red-breasted Nuthatch", "Yellow-rumped Warbler", "Mountain Chickadee", "Wrentit",
    "Hermit Warbler", "Western Bluebird",
    "American Robin", "Steller's Jay", "Black-headed Grosbeak",
]  # fmt: skip


def read(name):
    table = pd.read_csv(folder / name, encoding="latin1", dtype={"StateNum": int, "Route": int}, low_memory=False)
    table.columns = [c.strip() for c in table.columns]
    return table[
        (table.StateNum == 14)
        & (table.RPID == 101)
        & table.Route.isin([GROVE, *OUTSIDE])
        & table.Year.between(SINCE, last)
    ]


weather = read("Weather.csv")
weather = weather[(weather.CountryNum == 840) & (weather.RunType == 1)]
birds = read("50-StopData/Fifty2.csv").merge(weather[["RouteDataID"]], on="RouteDataID")
names = (
    pd.read_csv(folder / "SpeciesList.csv", encoding="latin1")
    .rename(columns=str.strip)
    .set_index("AOU")["English_Common_Name"]
)
birds["kind"] = birds.AOU.map(names).map(lambda n: re.sub(r"^\([^)]*\)\s*", "", n))


def mornings(route, kind, stops):
    """Birds counted on each morning, and whether it came after the fire."""
    years = sorted(weather[weather.Route == route].Year)
    rows = birds[(birds.Route == route) & (birds.kind == kind)].groupby("Year")[stops].sum().sum(axis=1)
    return rows.reindex(years, fill_value=0).to_numpy(float), np.array(years) > FIRE


def regression(x, y):
    """Poisson regression by least squares in rounds. Gives the effects and their standard errors, widened for extra spread."""
    effects = np.zeros(x.shape[1])
    effects[0] = np.log(y.mean() + 0.1)
    for _ in range(60):
        guess = np.exp(np.clip(x @ effects, -12, 12))
        weighted = x.T * guess
        better = np.linalg.solve(
            weighted @ x + 1e-9 * np.eye(x.shape[1]), weighted @ (x @ effects + (y - guess) / guess)
        )
        done = np.abs(better - effects).max() < 1e-8
        effects = better
        if done:
            break
    guess = np.exp(np.clip(x @ effects, -12, 12))
    spread = max(1, ((y - guess) ** 2 / np.maximum(guess, 0.05)).sum() / (len(y) - x.shape[1]))
    return effects, np.sqrt(np.diag(np.linalg.inv((x.T * guess) @ x + 1e-9 * np.eye(x.shape[1]))) * spread)


print(f"{'':24}{'burned road':>16}{'other roads':>16}   burned road against the others")
for kind in BIRDS:
    burned = mornings(GROVE, kind, STOPS[7:])
    others = [mornings(route, kind, STOPS) for route in OUTSIDE]
    sides = [sum(m[after == when].mean() for m, after in others) for when in (False, True)]
    roads = [burned] + [o for o in others if o[0].sum() >= 8]  # a road with hardly any such birds says nothing
    count, after = (np.concatenate([r[i] for r in roads]) for i in (0, 1))
    which = np.concatenate([np.full(len(r[0]), i) for i, r in enumerate(roads)])
    columns = [which == i for i in range(len(roads))] + [after, after & (which == 0)]
    effects, error = regression(np.column_stack(columns).astype(float), count)
    ratio, low, high = np.exp(effects[-1] + np.array([0, -1.96, 1.96]) * error[-1])
    birds_a_morning = [burned[0][~burned[1]].mean(), burned[0][burned[1]].mean(), *sides]
    a, b, c, d = (int(v * 10 + 0.5 + 1e-6) / 10 for v in birds_a_morning)  # a half rounds up, as in the picture
    sure = "" if low <= 1 <= high else "  *"
    print(f"{kind:24}{a:7.1f} ->{b:6.1f}{c:7.1f} ->{d:6.1f}   {ratio:.2f} ({low:.2f} to {high:.2f}){sure}")
