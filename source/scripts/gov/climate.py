"""The park's temperature and rain, measured since 1895 and modeled to 2099. Writes g_climate.json.

Reads   NOAA nClimGrid: monthly maps, 5 km cells. Two files, 3.3 GB together, kept in --work after the first run
        LOCA2 for California: 15 climate models brought down to 3 km cells, from Cal-Adapt's public bucket "cadcat"
Usage   python climate.py --park park_boundary.geojson --work some_folder --out ../data

NOAA fills in the space between weather stations, and there were few stations early on. The models run about one degree warmer
than the last ten years really were.
"""
import argparse
from pathlib import Path

import fsspec
import h5py
import numpy as np
import pandas as pd
import requests
import zarr

from common import park_test, rounded, write

MEASURED = "https://noaa-nclimgrid-monthly-pds.s3.amazonaws.com/nclimgrid_{}.nc"
MODELS = "s3://cadcat/loca2/annual-climate-projections/multimodel_gridded/{}/mean/{}/annual/d03"
FUTURES = {"middle": "ssp245", "high": "ssp370", "highest": "ssp585"}
BOX = (37.4, 38.25, -119.95, -119.15)  # south, north, west, east
FIRST = 1895


def download(name, folder):
    path = Path(folder) / f"nclimgrid_{name}.nc"
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        with requests.get(MEASURED.format(name), stream=True, timeout=120) as answer:
            answer.raise_for_status()
            part = path.with_suffix(".part")
            with open(part, "wb") as out:
                for piece in answer.iter_content(1 << 22):
                    out.write(piece)
            part.rename(path)
    return path


def measured(name, folder):
    """Full years as (year, month, row, column), with latitude and longitude."""
    with h5py.File(download(name, folder)) as f:
        lat, lon, days = f["lat"][:], f["lon"][:], f["time"][:]
        rows = np.where((lat > BOX[0]) & (lat < BOX[1]))[0]
        columns = np.where((lon > BOX[2]) & (lon < BOX[3]))[0]
        values = f[name][:, rows[0]:rows[-1] + 1, columns[0]:columns[-1] + 1].astype(float)
    began = pd.Timestamp("1800-01-01") + pd.Timedelta(days=float(days[0]))
    assert (began.year, began.month) == (FIRST, 1), f"the file starts at {began}, not in January {FIRST}"
    values[values < -900] = np.nan
    years = len(values) // 12
    return values[: years * 12].reshape(years, 12, *values.shape[1:]), lat[rows], lon[columns]


def modeled(variable, future, in_park):
    """The average over the park for every year."""
    grid = zarr.open_consolidated(fsspec.get_mapper(MODELS.format(variable, future), anon=True))
    lat, lon, year = grid["lat"][:], grid["lon"][:], grid["year"][:].astype(int)
    rows = np.where((lat > BOX[0]) & (lat < BOX[1]))[0]
    columns = np.where((lon > BOX[2]) & (lon < BOX[3]))[0]
    values = grid[variable][:, rows[0]:rows[-1] + 1, columns[0]:columns[-1] + 1]
    inside = np.array([[in_park(x, y) for x in lon[columns]] for y in lat[rows]])
    return values[:, inside].mean(1), year


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("--park", required=True)
    options.add_argument("--work", required=True, help="folder for the two large files")
    options.add_argument("--out", default="../data")
    o = options.parse_args()
    in_park = park_test(o.park)

    heat, lat, lon = measured("tavg", o.work)
    rain = measured("prcp", o.work)[0] / 25.4
    heat = heat * 9 / 5 + 32
    inside = np.array([[in_park(x, y) for x in lon] for y in lat])
    years = np.arange(FIRST, FIRST + len(heat))
    monthly, wet = heat[:, :, inside].mean(2), rain[:, :, inside].mean(2)
    yearly = monthly.mean(1)
    base = (years >= 1961) & (years <= 1990)
    early, late = years <= 1924, years >= years[-1] - 29
    span = f"{years[late][0]}_{years[-1]}"
    cells = heat[late].mean((0, 1)) - heat[early].mean((0, 1))
    print(f"{inside.sum()} cells. {years[-10]} to {years[-1]} is {yearly[-10:].mean() - yearly[early].mean():.1f} F warmer than "
          f"{FIRST} to 1924")

    futures = {}
    for name, code in FUTURES.items():
        high, year = modeled("tasmax", code, in_park)
        low, _ = modeled("tasmin", code, in_park)
        inches, _ = modeled("pr", code, in_park)
        middle = (high + low) / 2
        middle = middle - middle[(year >= 1961) & (year <= 1990)].mean()
        futures[name] = {"code": code, "warmerThan1961to1990F": rounded(middle, 2), "rainInches": rounded(inches, 1)}
        print(f"{name}: {middle[-10:].mean():.1f} F warmer in {year[-10]} to {year[-1]}")

    write(o.out, "g_climate", {
        "measured": {
            "y0": FIRST,
            "meanF": rounded(yearly, 2),
            "warmerThan1961to1990F": rounded(yearly - yearly[base].mean(), 2),
            "rainInchesCalendarYear": rounded(wet.sum(1), 1),
            "rainInchesWaterYearFrom1896": rounded(wet[:-1, 9:].sum(1) + wet[1:, :9].sum(1), 1),
            "monthlyMeanF_1895_1924": rounded(monthly[early].mean(0), 1),
            f"monthlyMeanF_{span}": rounded(monthly[late].mean(0), 1),
        },
        "cells": {
            "lat": rounded(lat, 4), "lon": rounded(lon, 4), "inPark": inside.astype(int).tolist(),
            f"changeF_1895_1924_to_{span}": [[round(float(v), 2) if np.isfinite(v) else None for v in row] for row in cells],
        },
        "futures": {"y0": int(year[0]), **futures},
    })


if __name__ == "__main__":
    main()
