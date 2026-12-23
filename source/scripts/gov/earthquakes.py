"""Earthquakes in and around the park since 1966. Writes g_quakes.json.

Reads   the catalog of the Northern California Earthquake Data Center (USGS and UC Berkeley), one file a year, from AWS
Usage   python earthquakes.py --park park_boundary.geojson --out ../data

Keeps every earthquake inside the park and west of it, and those of magnitude 2.5 or more to the east, where there are more than
200,000 smaller ones. Credit line: "NCEDC (2014), Northern
California Earthquake Data Center. UC Berkeley Seismological Laboratory. Dataset. doi:10.7932/NCEDC."
The yearly count grows because instruments were added over time. Never show it as a trend.
"""
import argparse
import io
from concurrent.futures import ThreadPoolExecutor
from datetime import date

import numpy as np
import pandas as pd
import requests

from common import deflate, frame_xy, park_test, write

CATALOG = "https://ncedc-pds.s3.us-east-2.amazonaws.com/earthquake_catalogs/NCEDC/{}.ehpcsv"
SOUTH, NORTH_LAT, WEST_LON, EAST = 37.35, 38.35, -120.0, -118.6
SMALLEST_EAST = 2.5  # east of the line below
LINE = -119.2
COLUMNS = ["time", "latitude", "longitude", "depth", "mag", "type"]


def year_of_quakes(year):
    answer = requests.get(CATALOG.format(year), timeout=300)
    answer.raise_for_status()
    q = pd.read_csv(io.BytesIO(answer.content), usecols=COLUMNS, encoding="latin1", on_bad_lines="skip", low_memory=False)
    q["mag"] = pd.to_numeric(q["mag"], errors="coerce")
    natural = q["type"].astype(str).str.strip().str[:2] == "eq"  # leaves out blasts in quarries
    here = q.latitude.between(SOUTH, NORTH_LAT) & q.longitude.between(WEST_LON, EAST)
    return q[natural & here & q.depth.between(-4, 45) & q.mag.notna()]


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("--park", required=True)
    options.add_argument("--last", type=int, default=date.today().year)
    options.add_argument("--out", default="../data")
    o = options.parse_args()
    with ThreadPoolExecutor(6) as pool:
        quakes = pd.concat(pool.map(year_of_quakes, range(1966, o.last + 1)), ignore_index=True)
    in_park = park_test(o.park)
    inside = np.array([in_park(lon, lat) for lon, lat in zip(quakes.longitude, quakes.latitude)])
    print(f"{len(quakes)} earthquakes in the block, {inside.sum()} in the park, largest there {quakes.mag[inside].max()}")
    keep = inside | (quakes.mag >= SMALLEST_EAST).values | (quakes.longitude < LINE).values
    kept = quakes[keep]
    x, y = frame_xy(kept.longitude, kept.latitude)
    when = pd.to_datetime(kept["time"], format="ISO8601", utc=True)
    days = (when - pd.Timestamp("1970-01-01", tz="UTC")).dt.total_seconds() // 86400
    rows = np.stack([
        days, np.round(x / 10), np.round(y / 10), np.round(kept.depth * 10), np.round(kept.mag * 10), inside[keep],
    ], axis=1).astype("<i2")
    write(o.out, "g_quakes", {
        "n": len(rows),
        "fields": ["days since 1970-01-01", "x, 10 m", "y, 10 m", "depth, 100 m", "magnitude x 10", "1 = inside the park"],
        "type": "Int16, little endian, one row after another",
        "d": deflate(rows),
    })


if __name__ == "__main__":
    main()
