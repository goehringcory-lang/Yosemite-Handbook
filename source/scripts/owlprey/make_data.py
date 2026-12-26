"""Data of the two prey pictures on the Great Gray Owl page: data/d_owlprey.json.

  python3 -I make_data.py FOLDER_WITH_THE_THREE_CSV_FILES data/d_owlprey.json

Source: the data files of the park's great gray owl prey survey, 2023 and 2024 (report: doi.org/10.36967/2317846). The
survey plots are places where a rare owl hunts, so nothing that points to one goes into the output: no names, no station
codes, no dates, not even which photographs come from the same camera. What stays is the time of day, to the minute.
"""

import csv
import datetime as dt
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

GAP = 60  # seconds without a new photograph that end a visit, the report's own rule for a burst
KINDS = {
    "Microtus": "vole",
    "Peromyscus": "deer mouse",
    "Mustela": "weasel",
    "Urocyon": "gray fox",
    "Mephitis": "skunk",
    "Neotamias": "chipmunk",
}


def rows(folder):
    path = next(Path(folder).glob("*_Occurrence.csv"))
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def photographs(all_rows):
    """(kind, camera, time) of every photograph. Its name holds the camera and the time to the second."""
    out = []
    for r in all_rows:
        if r["basisOfRecord"] != "MachineObservation":
            continue
        camera, stamp = re.match(r"NSCF([A-Z]+\d)_(\d{12})_\d+\.JPG", r["occurrenceID"]).groups()
        kind = KINDS[r["scientificName"].split()[0]]
        out.append((kind, (r["eventID"], camera), dt.datetime.strptime(stamp, "%y%m%d%H%M%S")))
    return out


def visits(photos):
    """(minute of the day, photographs, seconds from the first to the last) of every visit"""
    at = defaultdict(list)
    for _, camera, time in photos:
        at[camera].append(time)
    out = []
    for times in at.values():
        times.sort()
        first = last = times[0]
        n = 1
        for t in times[1:]:
            if (t - last).total_seconds() > GAP:
                out.append((first, n, last))
                first, n = t, 0
            last = t
            n += 1
        out.append((first, n, last))
    return sorted((a.hour * 60 + a.minute, n, round((b - a).total_seconds())) for a, n, b in out)


def main(folder, target):
    table = rows(folder)
    photos = photographs(table)
    voles = [p for p in photos if p[0] == "vole"]
    minute = Counter(t.hour * 60 + t.minute for _, _, t in voles)
    came = visits(voles)
    others = []
    for kind in dict.fromkeys(KINDS.values()):
        if kind != "vole":
            others += [[kind, m, n] for m, n, _ in visits([p for p in photos if p[0] == kind])]
    trapped = Counter(r["scientificName"].split()[0] for r in table if r["basisOfRecord"] == "LivingSpecimen")
    data = {
        "photos": [minute[m] for m in range(1440)],
        "visits": [[m, n, s] for m, n, s in came],
        "others": sorted(others, key=lambda q: q[1]),
        "trapped": {"vole": trapped["Microtus"], "all": sum(trapped.values())},
    }
    assert sum(data["photos"]) == sum(n for _, n, _ in came) == len(voles)
    text = json.dumps(data, separators=(",", ":"))
    # nothing that names a place may slip in: the only words are the kinds of animals and the four headings
    known = set(" ".join(KINDS.values()).split()) | {"photos", "visits", "others", "trapped", "all"}
    assert set(re.findall(r"[A-Za-z]+", text)) <= known
    Path(target).write_text(text, encoding="utf-8")
    print(f"{len(voles)} vole photographs, {len(came)} visits, {len(others)} visits by others, {len(text)} bytes")


if __name__ == "__main__":
    main(*sys.argv[1:3])
