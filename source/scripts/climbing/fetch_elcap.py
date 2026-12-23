"""Fetch the bare ground around El Capitan from the USGS laser scan of October 2019 (public bucket prd-tnm).

    python3 fetch_elcap.py OUT.npy

Only the cliff is drawn from it. The picture made from it does not show the Valley floor in detail.
"""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "laser"))
import dtm  # noqa: E402

BOX = (266_200, 4_177_800, 269_000, 4_180_600)  # west, south, east, north, UTM zone 11 metres
CELL = 1.5

if __name__ == "__main__":
    dtm.get(*BOX, CELL, sys.argv[1])
