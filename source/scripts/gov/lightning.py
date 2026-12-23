"""Lightning storms and the fires found after them. Writes g_storms.json.

Reads   the GOES West lightning mapper, one file for every 20 seconds, from NOAA's public bucket on AWS
        inputs/fires_after_storms.csv: the fires found after each storm, from the National Interagency Fire Center
Usage   python lightning.py --park park_boundary.geojson --out ../data

To add a storm, add a line to STORMS and its fires to the CSV. GOES-17 was GOES West until January 4, 2023, and GOES-18 since.
The satellite sees 70 to 90 percent of flashes, places each one to within several miles, and also counts flashes that never
leave the cloud.
"""
import argparse
import csv
import io
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta
from pathlib import Path

import h5py
import requests

from common import frame_xy, park_test, write

STORMS = [
    # name, satellite, first and last hour in Pacific daylight time, box: south, north, west, east
    ("August 12, 2026", 18, "2026-08-12T03:00", "2026-08-12T09:00", (37.2, 38.5, -120.1, -118.7)),
    ("July 30, 2021", 17, "2021-07-30T12:00", "2021-07-30T18:00", (37.2, 38.5, -120.1, -118.7)),
]
PACIFIC = timedelta(hours=-7)
STEP = 20  # seconds: the length of one file
session = requests.Session()


def files_in_hour(satellite, hour):
    bucket = f"https://noaa-goes{satellite}.s3.amazonaws.com/"
    listing = session.get(bucket, params={"list-type": 2, "prefix": f"GLM-L2-LCFA/{hour:%Y/%j/%H}/"}, timeout=60)
    listing.raise_for_status()
    return [bucket + key for key in re.findall(r"<Key>([^<]+\.nc)</Key>", listing.text)]


def flashes_in_file(address, box):
    south, north, west, east = box
    answer = session.get(address, timeout=60)
    answer.raise_for_status()
    with h5py.File(io.BytesIO(answer.content)) as f:
        lat, lon = f["flash_lat"][:], f["flash_lon"][:]
    inside = (lat > south) & (lat < north) & (lon > west) & (lon < east)
    began = datetime.strptime(re.search(r"_s(\d{13})", address).group(1), "%Y%j%H%M%S") + PACIFIC
    return [(began, float(a), float(b)) for a, b in zip(lon[inside], lat[inside])]


def read_storm(name, satellite, first, last, box, in_park, fires):
    start, end = datetime.fromisoformat(first), datetime.fromisoformat(last)
    hours = [start - PACIFIC + timedelta(hours=h) for h in range(int((end - start).total_seconds() // 3600))]
    addresses = [address for hour in hours for address in files_in_hour(satellite, hour)]
    with ThreadPoolExecutor(16) as pool:
        flashes = [flash for found in pool.map(lambda a: flashes_in_file(a, box), addresses) for flash in found]
    rows = []
    for when, lon, lat in flashes:
        x, y = frame_xy(round(lon, 3), round(lat, 3))
        step = int((when - start).total_seconds() // STEP)
        rows.append([step, round(float(x) / 10), round(float(y) / 10), int(in_park(round(lon, 3), round(lat, 3)))])
    rows.sort()
    print(f"{name}: {len(addresses)} files, {len(rows)} flashes, {sum(r[3] for r in rows)} in the park")
    found = []
    for fire in fires:
        if fire["storm"] == name:
            x, y = frame_xy(float(fire["lon"]), float(fire["lat"]))
            found.append([fire["name"], round(float(x) / 10), round(float(y) / 10), fire["found"], float(fire["acres"])])
    return {"name": name, "start": first, "step": f"{STEP} seconds", "flashes": rows, "fires": found}


def main():
    options = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    options.add_argument("--park", required=True)
    options.add_argument("--fires", default=Path(__file__).parent / "inputs/fires_after_storms.csv")
    options.add_argument("--out", default="../data")
    o = options.parse_args()
    in_park = park_test(o.park)
    fires = list(csv.DictReader(open(o.fires, encoding="utf-8")))
    write(o.out, "g_storms", {
        "frame": "x and y in units of 10 meters from the west and north edges of the handbook map frame. "
                 "Fourth number of a flash: 1 if inside the park",
        "storms": [read_storm(*storm, in_park, fires) for storm in STORMS],
    })


if __name__ == "__main__":
    main()
