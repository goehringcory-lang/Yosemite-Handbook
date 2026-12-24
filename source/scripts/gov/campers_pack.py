"""Where campers come from: python campers_pack.py 10_camping_all_years_homezip.csv 10_camping_by_year_homezip.csv
nation-albers-10m.json OUT.json
The tables hold the number of campsites booked for each home ZIP code (Recreation.gov), one for all years together and one
year by year. Groups under five are pooled. In the yearly table that hides many far homes, so the first table counts for
all sums, and the share of California in a single year is estimated.
Places come from the free Python package "zipcodes", the outline of the country from the npm package "us-atlas"."""

import base64
import csv
import json
import math
import sys
import zlib
from collections import Counter, defaultdict

import numpy as np
import zipcodes

LEFT_OUT = {"95389"}  # Yosemite itself: these rows were probably typed in by staff
PARK = (-119.54, 37.75)
AREAS = {  # the first three digits of the ZIP codes
    "San Francisco Bay": [*range(940, 952), 954],
    "Los Angeles": [*range(900, 919), 926, 927, 928],
    "San Diego": [919, 920, 921],
    "Sacramento": [956, 957, 958, 942],
    "Fresno": [936, 937, 938],
    "Seattle": [980, 981],
    "Portland": [972, 970, 971],
    "Salt Lake City": [840, 841],
    "Las Vegas": [889, 890, 891],
    "Reno": [894, 895],
    "Phoenix": [850, 852, 853],
    "Denver": [800, 801, 802, 803],
    "Minneapolis": [550, 551, 553, 554],
    "Dallas": [750, 751, 752, 753, 760, 761, 762],
    "Houston": [770, 772, 773, 774, 775],
    "Chicago": [600, 601, 602, 603, 604, 605, 606],
    "New York": [*range(100, 120), 70, 71, 72, 73, 74, 75, 76],
    "Washington": [200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 220, 221, 222, 223],
    "Boston": [18, 19, 20, 21, 22, 24],
    "Atlanta": [300, 301, 302, 303],
    "Miami": [330, 331, 332, 333],
}
OFF = 65535  # a home that is not on this map: Alaska, Hawaii, the islands, soldiers abroad


def albers(lon, lat):
    """d3's map of the United States: 975 by 610 units, scale 1300."""
    r = math.radians
    n = (math.sin(r(29.5)) + math.sin(r(45.5))) / 2
    c = math.cos(r(29.5)) ** 2 + 2 * n * math.sin(r(29.5))

    def raw(lo, la):
        q = math.sqrt(c - 2 * n * math.sin(r(la))) / n
        return q * math.sin(n * r(lo + 96)), -q * math.cos(n * r(lo + 96))

    (x, y), (cx, cy) = raw(lon, lat), raw(-96.6, 38.7)
    return 487.5 + 1300 * (x - cx), 305 - 1300 * (y - cy)


def miles(lon, lat):
    a, b, c, d = map(math.radians, (lon, lat, *PARK))
    return (
        3958.8
        * 2
        * math.asin(math.sqrt(math.sin((b - d) / 2) ** 2 + math.cos(b) * math.cos(d) * math.sin((a - c) / 2) ** 2))
    )


def outline(path):
    """The mainland and the larger islands, with as few points as the eye needs."""
    t = json.load(open(path))
    (sx, sy), (tx, ty) = t["transform"]["scale"], t["transform"]["translate"]
    arcs = [np.cumsum(a, 0) * (sx, sy) + (tx, ty) for a in t["arcs"]]
    rings = []
    for poly in t["objects"]["nation"]["geometries"][0]["arcs"]:
        r = np.concatenate([(arcs[i] if i >= 0 else arcs[~i][::-1])[k > 0 :] for k, i in enumerate(poly[0])])
        x, y = r.T
        area = abs(np.dot(x[:-1], y[1:]) - np.dot(x[1:], y[:-1])) / 2
        inset = x.max() < 420 and y.mean() > 480  # Alaska and Hawaii, which the usual map puts below California
        if area > 2.5 and not inset:
            rings.append((area, r))
    out = []
    for _, r in sorted(rings, key=lambda q: -q[0]):
        half = len(r) // 2
        p = np.concatenate([thin(r[: half + 1], 0.5)[:-1], thin(r[half:], 0.5)])
        out.append([round(float(v), 1) for v in p.ravel()])
    return out


def thin(p, tol):
    if len(p) < 3:
        return p
    a, b = p[0], p[-1]
    d = b - a
    n = np.hypot(*d)
    off = np.abs(d[0] * (p[:, 1] - a[1]) - d[1] * (p[:, 0] - a[0])) / n if n else np.hypot(*(p - a).T)
    k = int(off.argmax())
    return np.concatenate([thin(p[: k + 1], tol)[:-1], thin(p[k:], tol)]) if off[k] > tol else p[[0, -1]]


def main(whole, table, nation, out):
    place = {
        z["zip_code"]: (float(z["long"]), float(z["lat"]), z["state"], z["city"])
        for z in zipcodes.list_all()
        if z["lat"] and z["long"]
    }
    rows, none, small, lost = defaultdict(Counter), Counter(), Counter(), Counter()
    for r in csv.DictReader(open(table, encoding="utf-8")):
        y, z, n = int(r["year"]), r["zip"], int(r["reservations"])
        if z in LEFT_OUT:
            continue
        if z == "no_us_zip":
            none[y] += n
        elif z == "under_5":
            small[y] += n
        elif z not in place:
            lost[y] += n
        else:
            rows[z][y] += n
    years = sorted({y for c in rows.values() for y in c})
    total = Counter()
    for r in csv.DictReader(open(whole, encoding="utf-8")):
        if r["zip"] in place and r["zip"] not in LEFT_OUT:
            total[r["zip"]] = int(r["reservations"])
    short = [z for z, c in rows.items() if sum(c.values()) > total[z]]
    if short:
        raise ValueError(f"more bookings in single years than in all years: {short[:5]}")
    for z in total:
        rows[z]  # homes that never had five bookings in one year
    known = sum(total.values())
    yearly = sum(sum(c.values()) for c in rows.values())
    print(
        f"{years[0]} to {years[-1]}: {known:,} bookings with a home, {yearly:,} of them in the yearly table, {sum(small.values()):,} in small groups there, {sum(none.values()):,} without a US ZIP code, {sum(lost.values()):,} with an unknown one; {len(rows):,} ZIP codes"
    )
    print("without a US ZIP code, by year", dict(sorted(none.items())))
    state, area, far, by_year = Counter(), Counter(), [], defaultdict(Counter)
    prefix = {p: k for k, v in AREAS.items() for p in v}
    for z, c in rows.items():
        n = total[z]
        lon, lat, s, _ = place[z]
        state[s] += n
        area[prefix.get(int(z[:3]), "-")] += n
        far.append((miles(lon, lat), n))
        for y, v in c.items():
            by_year[y][s] += v
    far.sort()
    d, w = np.array(far).T
    q = np.cumsum(w) / w.sum()
    print(
        "half of the campers live within",
        round(d[np.searchsorted(q, 0.5)]),
        "miles, nine of ten within",
        round(d[np.searchsorted(q, 0.9)]),
        "; within 200 miles",
        round(100 * w[d < 200].sum() / w.sum(), 1),
        "%, within 800",
        round(100 * w[d < 800].sum() / w.sum(), 1),
        "%; mean",
        round((d * w).sum() / w.sum()),
    )
    print("states", len(state), [(s, n, round(100 * n / known, 1)) for s, n in state.most_common(14)])
    print("areas", [(s, round(100 * n / known, 1)) for s, n in area.most_common()])
    # how many of the small groups live in California: what the first table has more than the second
    inside = (state["CA"] - sum(c["CA"] for c in by_year.values())) / (known - yearly)
    share = {y: (c["CA"] + inside * small[y]) / (sum(c.values()) + small[y]) for y, c in sorted(by_year.items())}
    print(
        f"small groups in California {100 * inside:.0f}%; California by year",
        {y: round(100 * v, 1) for y, v in share.items()},
        "bookings",
        {y: sum(c.values()) for y, c in sorted(by_year.items())},
    )
    # the same for the distance: nearer than 200 miles, up to 800, and farther
    near = lambda z: sum(miles(*place[z][:2]) >= m for m in (200, 800))
    group = {z: near(z) for z in rows}
    every, single = Counter(), defaultdict(Counter)
    for z, c in rows.items():
        every[group[z]] += total[z]
        for y, v in c.items():
            single[y][group[z]] += v
    hidden = [(every[k] - sum(c[k] for c in single.values())) / (known - yearly) for k in range(3)]
    ways = {
        y: [round((single[y][k] + hidden[k] * small[y]) / (sum(single[y].values()) + small[y]), 4) for k in range(3)]
        for y in years
    }
    print(
        "small groups by distance",
        [round(100 * v) for v in hidden],
        "all years",
        [round(100 * every[k] / known, 1) for k in range(3)],
        "by year",
        {y: [round(100 * v) for v in w] for y, w in ways.items()},
    )
    zs = sorted(rows)
    at = {}
    for z in zs:
        lon, lat, s, _ = place[z]
        x, y = albers(lon, lat)
        at[z] = (x, y) if s not in ("AK", "HI") and -5 < x < 980 and -5 < y < 615 and lon < -60 else None
    print("not on the map:", sum(total[z] for z in zs if not at[z]), "bookings")
    xy = np.array([[at[z][0] * 64, at[z][1] * 64] if at[z] else [OFF, OFF] for z in zs]).round().astype("<u2")
    towns = sorted({f"{place[z][3]}, {place[z][2]}" for z in zs})
    town = {t: i for i, t in enumerate(towns)}
    index = {z: i for i, z in enumerate(zs)}
    lists, starts = [], [0]
    for y in years:
        lists += [(index[z], rows[z][y]) for z in zs if rows[z][y]]
        starts.append(len(lists))
    e = np.array(lists)
    names = []
    for k, v in AREAS.items():
        inside = [z for z in zs if int(z[:3]) in v and at[z]]
        n = sum(total[z] for z in inside)
        if n:
            names.append([k, *(round(sum(at[z][i] * total[z] for z in inside) / n, 1) for i in (0, 1)), n])
    pack = lambda a: base64.b64encode(zlib.compress(a.tobytes() if hasattr(a, "tobytes") else a, 9)).decode()
    number = np.array([int(z) for z in zs])
    json.dump(
        {
            "y": years,
            "n": len(zs),
            "xy": pack(xy),
            "zip": pack(np.diff(number, prepend=0).astype("<u2")),
            "town": pack(np.array([town[f"{place[z][3]}, {place[z][2]}"] for z in zs]).astype("<u2")),
            "towns": pack("\n".join(towns).encode()),
            "all": pack(np.array([total[z] for z in zs]).astype("<u2")),
            "i": pack(np.diff(e[:, 0], prepend=0).astype("<i2")),
            "v": pack(np.minimum(e[:, 1], 65535).astype("<u2")),
            "at": starts,
            "land": outline(nation),
            "names": names,
            "known": known,
            "sum": [sum(by_year[y].values()) for y in years],
            "ca": [round(share[y], 4) for y in years],
            "far": [ways[y] for y in years],
            "states": [[s, n] for s, n in state.most_common()],
        },
        open(out, "w"),
        separators=(",", ":"),
    )


if __name__ == "__main__":
    main(*sys.argv[1:5])
