"""Make d_mamm.json, the data behind the handbook's mammal map.

Usage:
  python3 build_data.py GBIF_CSV BOUNDARY_GEOJSON GRIDS_JSON OUTPUT

  GBIF_CSV          Yosemite-DaDa/data_mammals/gbif_mammalia.csv (in the local research library)
  BOUNDARY_GEOJSON  Yosemite-DaDa/data_geo/raw/nps_arcgis/YOSE_BND_ParkBoundary.geojson
  GRIDS_JSON        working_files_v3/data/d_grids.json (the handbook's elevation grid)

Rules built in:
  * Protected animals get no records at all: not a dot, not a count, nothing in the output.
  * Records outside the park boundary, or vaguer than 2 km, are dropped.
  * Records far outside an animal's known heights are left off as likely mistakes (and counted), except
    specimens of the Museum of Vertebrate Zoology.
  * Dots are whole 1 km squares. No names of observers, no dates, no record ids are kept.
    The few squares past the eastern edge of the handbook's terrain are counted but not drawn.
  * A height range is taken from the records only where there are enough of them (see RECORDS);
    otherwise from a published statement, named in the species' text; otherwise there is none.
"""

import base64
import collections
import csv
import json
import math
import sys
import zlib

from species_table import GROUPS, SPECIES  # noqa: E402  (the table is its own file)

X0, Y1 = 242500, 4231000  # the handbook map's corner in UTM zone 11 (metres)


def utm11(lat, lon):
    a, f, k0 = 6378137.0, 1 / 298.257222101, 0.9996
    lon0 = math.radians(-117)
    e2 = f * (2 - f)
    ep2 = e2 / (1 - e2)
    la, lo = math.radians(lat), math.radians(lon)
    n = a / math.sqrt(1 - e2 * math.sin(la) ** 2)
    t = math.tan(la) ** 2
    c = ep2 * math.cos(la) ** 2
    A = math.cos(la) * (lo - lon0)
    m = a * (
        (1 - e2 / 4 - 3 * e2**2 / 64 - 5 * e2**3 / 256) * la
        - (3 * e2 / 8 + 3 * e2**2 / 32 + 45 * e2**3 / 1024) * math.sin(2 * la)
        + (15 * e2**2 / 256 + 45 * e2**3 / 1024) * math.sin(4 * la)
        - (35 * e2**3 / 3072) * math.sin(6 * la)
    )
    x = k0 * n * (A + (1 - t + c) * A**3 / 6 + (5 - 18 * t + t**2 + 72 * c - 58 * ep2) * A**5 / 120) + 500000
    y = k0 * (
        m
        + n
        * math.tan(la)
        * (A**2 / 2 + (5 - t + 9 * c + 4 * c**2) * A**4 / 24 + (61 - 58 * t + t**2 + 600 * c - 330 * ep2) * A**6 / 720)
    )
    return x, y


def elevation_grid(path):
    g = json.load(open(path))["dem"]
    raw = zlib.decompress(base64.b64decode(g["d"]))
    v = [int.from_bytes(raw[i : i + 2], "little", signed=True) for i in range(0, len(raw), 2)]
    w, h = g["w"], g["h"]
    e, above = [], 0
    for j in range(h):
        row = [0] * w
        above += v[j * w]
        row[0] = above
        for q in range(1, w):
            row[q] = row[q - 1] + v[j * w + q]
        e.append(row)
    return e, w, h


def park_test(path):
    rings = []
    for f in json.load(open(path))["features"]:
        g = f["geometry"]
        rings += g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]

    def inside(ring, x, y):
        c, j = False, len(ring) - 1
        for i in range(len(ring)):
            xi, yi = ring[i][:2]
            xj, yj = ring[j][:2]
            if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
                c = not c
            j = i
        return c

    return lambda lon, lat: any(
        inside(p[0], lon, lat) and not any(inside(h, lon, lat) for h in p[1:]) for p in rings
    )


def main(gbif, boundary, grids, out):
    inpark = park_test(boundary)
    e, w, h = elevation_grid(grids)
    of_name = {}
    for s in SPECIES:
        for name in s["gbif"]:
            assert name not in of_name, name
            of_name[name] = s["k"]
    protected = {s["k"] for s in SPECIES if s.get("protected")}
    records = collections.defaultdict(list)  # key -> [(cell, feet, is_specimen)]
    for r in csv.DictReader(open(gbif, encoding="utf-8")):
        key = of_name.get(r["species"] or r["scientificName"])
        if key is None or key in protected:  # protected animals are never read further
            continue
        try:
            lat, lon = float(r["decimalLatitude"]), float(r["decimalLongitude"])
        except ValueError:
            continue
        if float(r["coordinateUncertaintyInMeters"] or 0) > 2000 or not inpark(lon, lat):
            continue
        east, north = utm11(lat, lon)
        x, z = (east - X0) / 1000, (Y1 - north) / 1000
        feet = e[min(h - 1, max(0, int(z / 0.12)))][min(w - 1, max(0, int(x / 0.12)))] * 3.28084
        records[key].append(((int(x), int(z)), feet, r["basisOfRecord"] != "HUMAN_OBSERVATION", r["institutionCode"] == "MVZ"))

    rows = []
    for s in SPECIES:
        rec = records.get(s["k"], [])
        row = {k: s[k] for k in ("k", "n", "s", "g", "fact")}
        for k in ("st", "protected", "gone", "tn", "resurvey", "hab", "pin"):
            if s.get(k):
                row["p" if k == "protected" else k] = s[k]
        how = s.get("range")
        if how == "records":
            feet = sorted(f for _, f, _, _ in rec)
            squares = len({r[0] for r in rec})
            assert len(feet) >= 15 and squares >= 8, (s["k"], len(feet), squares)
            pick = lambda p: feet[round(p * (len(feet) - 1))]
            row["r"] = [int(round(pick(0.02), -2)), int(round(pick(0.98), -2))]
            row["rn"] = "where the middle 96% of park records fall"
        elif how == "extremes":
            feet = [f for _, f, _, _ in rec]
            row["r"] = [int(round(min(feet), -2)), int(round(max(feet), -2))]
            row["rn"] = "lowest and highest park records"
        elif how:
            row["r"] = [how[0], how[1]]
            row["rn"] = how[2]
        if s.get("tn"):  # the seven surveyed twice: the band is what the resurvey found
            row["r"] = s["tn"]["now"]
            row["rn"] = "where the resurvey of 2003 to 2006 found it"
            if s.get("band"):
                row["r"] = list(s["band"][:2])
                row["rn"] = s["band"][2]
        # A record far outside an animal's known heights is most likely a wrong name or a wrong place. Where the
        # heights come from the resurvey or from the bulk of the records, such records are left off. Specimens of
        # the Museum of Vertebrate Zoology (Grinnell's and the resurvey's own) are always kept.
        if rec and (s.get("tn") or how == "records"):
            lo, hi = row["r"]
            if s.get("tn"):
                lo, hi = min(lo, s["tn"]["then"][0]), max(hi, s["tn"]["then"][1])
            odd = [r for r in rec if not r[3] and ((lo >= 5000 and r[1] < lo - 1500) or r[1] > hi + 1500)]
            if odd:
                rec = [r for r in rec if r not in odd]
                row["odd"] = len(odd)
        cells = collections.Counter()
        museum = collections.Counter()
        for cell, _, specimen, _ in rec:
            cells[cell] += 1
            museum[cell] += specimen
        if rec:
            row["obs"] = sum(1 for r in rec if not r[2])
            row["mus"] = sum(1 for r in rec if r[2])
            # the handbook's terrain stops 61.9 km east of its corner, a little short of the park's east edge
            row["d"] = [v for c in sorted(cells) if c[0] + 0.5 < 61.9 for v in (c[0], c[1], cells[c] - museum[c], museum[c])]
        rows.append(row)
    assert not any("d" in r or "obs" in r for r in rows if r.get("p")), "a protected animal has records"
    json.dump({"groups": GROUPS, "sp": rows}, open(out, "w"), ensure_ascii=False, separators=(",", ":"))
    n = lambda k: sum(1 for r in rows if k in r)
    print(f"{len(rows)} mammals, {n('d')} with dots, {n('r')} with a height range, "
          f"{sum(1 for r in rows if 'd' not in r and 'r' not in r)} with neither, {n('p')} protected")
    print("dots (1 km squares):", sum(len(r.get("d", [])) // 4 for r in rows))


if __name__ == "__main__":
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    main(*sys.argv[1:])
