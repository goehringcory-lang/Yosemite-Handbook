"""Step 2. One list of field plots: how high each one lies and which kinds of trees stand on it.

    python3 step2_plots.py FIRST SECOND ELEVATION grid.npz plots.json

FIRST       folder with the tables of the plots measured from 1988 to 1993 (Natural Resource Inventory):
            https://irma.nps.gov/DataStore/Reference/Profile/2288594
SECOND      folder with the tables of the plots measured in 1998 and 1999 (Vegetation Mapping Inventory):
            https://irma.nps.gov/DataStore/Reference/Profile/2312926
ELEVATION   library/data_geo/elevation/YOSE_3DEP_30m_elev_m_float32.tif
grid.npz    from step 1

plots.json holds no place names and no coordinates, only height, year, inside the park or not, and the trees.
A tree counts when it is taller than about 3 to 5 feet, so seedlings do not.
"""

import csv
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np
import pyproj
import rasterio

FIRST, SECOND = Path(sys.argv[1]), Path(sys.argv[2])
ELEVATION, GRID, OUT = sys.argv[3:6]
FEET = 3.28084
csv.field_size_limit(10**9)

grid = np.load(GRID)
Z, INSIDE = grid["z"] * FEET, grid["inp"]
raster = rasterio.open(ELEVATION)
to_degrees = pyproj.Transformer.from_crs("EPSG:26911", "EPSG:4269", always_xy=True)


def rows(path, encoding):
    with open(path, encoding=encoding, errors="replace") as f:
        return list(csv.DictReader(f))


def number(text):
    return float(text) if text not in ("", "NA", None) else 0.0


def ground(east, north):
    """Height in feet from the elevation grid, and whether the place is inside the park."""
    if not east:
        return None, 0
    r, c = raster.index(*to_degrees.transform(east, north))
    if 1 <= r < Z.shape[0] - 1 and 1 <= c < Z.shape[1] - 1:
        return float(Z[r, c]), int(INSIDE[r, c])
    return None, 0


def place(source, year, written, east, north):
    """A plot, or None if the height written on the form is more than 600 feet from the height of its place."""
    height, inside = ground(east, north)
    good = 1000 < written < 13200
    if height and good and abs(height - written) > 600:
        return None
    return dict(src=source, year=year, el=written if good else height, inp=inside, trees=set())


# ---------- 1988 to 1993
FIRST_CODES = {
    "PICO11": "lodgepole", "PICO10": "lodgepole", "ABCO10": "white fir", "ABC010": "white fir",
    "PIAL10": "whitebark", "PIAl10": "whitebark", "CADE27": "incense-cedar", "CADE10": "incense-cedar",
    "ABMA10": "red fir", "PIJE10": "jeffrey", "PILA10": "sugar pine", "PIPO10": "ponderosa",
    "PIMO20": "western white pine", "QUCH10": "canyon live oak", "TSME10": "mountain hemlock",
    "QUKE10": "black oak", "JUOC10": "juniper", "JUOC20": "juniper", "PISA10": "gray pine",
    "PSME10": "douglas-fir", "UMCA10": "bay", "PIMO10": "pinyon", "POTR10": "aspen", "CONU10": "dogwood",
    "ACMA10": "bigleaf maple", "TOCA10": "nutmeg",
}  # fmt: skip
plots = {}
for p in rows(FIRST / "NRI_PLOT.csv", "utf-8-sig"):
    one = place("first", p["DATE"][-4:], number(p["ELEV_FT"]), number(p["UTME_NAD83"]), number(p["UTMN_NAD83"]))
    if one:
        plots[p["PLOTNO"].lstrip("0")] = one


def first_rows(name):
    for t in rows(FIRST / name, "utf-8-sig"):
        plot, tree = plots.get(t["PLOTNO"].lstrip("0")), FIRST_CODES.get(t["CODE"])
        if plot and tree:
            yield t, plot, tree


for t, plot, tree in first_rows("TREEDBH.csv"):  # every trunk measured
    plot["trees"].add(tree)
for t, plot, tree in first_rows("TREECNT.csv"):  # trees counted by height class; status 1 is alive
    if t["STATUS"] == "1" and any(number(t[x]) for x in ("TALLY1", "TALLY2", "TALLY3")):
        plot["trees"].add(tree)
heights = defaultdict(list)  # meters
for t, plot, tree in first_rows("TREEHTS.csv"):  # trees whose height was measured
    plot["trees"].add(tree)
    if number(t["MSD_TR_HT"]) > 0:
        heights[tree].append(number(t["MSD_TR_HT"]))

# On all these plots but one, the code for single-leaf pinyon was typed for western white pine: the written
# descriptions of the plots name Pinus monticola. Plot 228 really has a pinyon.
for name, plot in plots.items():
    if name != "228" and "pinyon" in plot["trees"]:
        plot["trees"].discard("pinyon")
        plot["trees"].add("western white pine")
# Plot 34 lies at 4,160 feet among canyon live oak and Douglas-fir. Its western white pine is a typing error,
# 3,000 feet below every other one.
plots["34"]["trees"].discard("western white pine")

# ---------- 1998 and 1999
SECOND_CODES = {
    "QUKE": "black oak", "CADE27": "incense-cedar", "PICOM": "lodgepole", "PICO": "lodgepole",
    "QUCH2": "canyon live oak", "PIPO": "ponderosa", "PIPOP": "ponderosa", "QUWI2": "interior live oak",
    "QUWIW": "interior live oak", "PIJE": "jeffrey", "POTR5": "aspen", "ABCO": "white fir", "ABCOL": "white fir",
    "PISA2": "gray pine", "PIMO": "pinyon", "PILA": "sugar pine", "AECA": "buckeye", "JUOC": "juniper",
    "JUOCA": "juniper", "JUOC2": "juniper", "ABMA": "red fir", "ABMAM": "red fir", "UMCA": "bay",
    "QUDO": "blue oak", "PIAL": "whitebark", "PIMO3": "western white pine", "ALRH2": "white alder",
    "PSME": "douglas-fir", "PSMEM": "douglas-fir", "TSME": "mountain hemlock", "CONU4": "dogwood",
    "PIAT": "knobcone", "ACMA3": "bigleaf maple", "QULO": "valley oak", "POBAT": "cottonwood",
    "POBA2": "cottonwood", "TOCA": "nutmeg", "SEGI2": "sequoia",
}  # fmt: skip
TALL = {"T1", "T2", "T3", "S1", "S2"}  # the tree and shrub layers; the ground layers hold seedlings
form = {p["Plot_Code"]: p for p in rows(SECOND / "YOSE_DEPO_tPlots.csv", "latin-1")}
second = {}
for e in rows(SECOND / "YOSE_DEPO_tPlotEvents.csv", "latin-1"):
    p = form[e["Plot_Code"]]
    written = number(p["Elevation"]) * (FEET if p["Elev_Units"].lower().startswith("m") else 1)
    one = place("second", e["Event_Date"][:4], written, number(e["Field_X"]), number(e["Field_Y"]))
    if one:
        second[e["Plot_Event"]] = one
for t in rows(SECOND / "YOSE_DEPO_tPlotEventSpecies.csv", "latin-1"):
    plot, tree = second.get(t["Plot_Event"]), SECOND_CODES.get(t["Spp_Code"])
    if plot and tree and any(layer in t["Stratum"] for layer in TALL):
        plot["trees"].add(tree)

# The park, and the strip west of it below 5,000 feet: the park itself has very little land that low
use = [p for p in [*plots.values(), *second.values()] if p["el"] and (p["inp"] or p["el"] < 5000)]
for p in use:
    p["trees"] = sorted(p["trees"])
json.dump(dict(plots=use, heights=heights), open(OUT, "w"))
print("plots", len(use), dict(Counter(p["src"] for p in use)), "in the park", sum(p["inp"] for p in use))
