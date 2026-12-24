"""Rockfalls whose hour is known, on a sheet of hours and days of the year, with what people saw and heard.

    python rockclock_pack.py OUTPUT_JSON

Times are Pacific Standard Time all year, as in the park's list. The accounts are shortened by us; nobody is named, and no
fall that hurt people is told.
"""

import datetime
import json
import re
import sys
from collections import Counter

from lines import records

TOLD = {
    "1872032602": [
        "Liberty Cap",
        "An earthquake woke the innkeeper between Vernal and Nevada Fall. He saw Nevada Fall stop running for half a minute. Thousands of tons of rock came off Liberty Cap, and the shock threw him to the ground. His house moved two inches.",
    ],
    "1923010301": [
        "Middle Brother",
        "The rush of air knocked over 500 feet of power line and whipped the tops off trees. Five to six hundred trees were gone. Five men and two teams of horses needed five and a half days to clear the road.",
    ],
    "1949102301": [
        "Sentinel Rock",
        "Dust blotted out the sun. The first sunlight of the day had just reached the cliff. The blow set off a second fall nearby, which buried 600 feet of the Four Mile Trail.",
    ],
    "1976100301": [
        "El Capitan",
        "Climbers saw cracks race across the wall as the morning sun warmed it. They moved. Then a piece about 200 feet wide and high came down and just missed them. For half an hour they could not see through the dust.",
    ],
    "1980011201": [
        "Castle Cliffs",
        "In the big storm of January 1980 a rock avalanche behind the maintenance yard woke almost everybody who lived nearby. A new stream then ran through the yard.",
    ],
    "1981120801": [
        "Elephant Rock",
        "The rock fell into the river. The story goes that the splash reached the road, and that somebody picked up trout from the pavement.",
    ],
    "1982040301": [
        "Cookie Cliff",
        "Rain had soaked the slope. Boulders the size of houses came down and wiped out about 150 yards of the El Portal Road.",
    ],
    "2000022201": [
        "Middle Brother",
        "A bus passed 15 seconds before the rocks crossed the road. In the museum building, 1.3 miles away, people felt the blow.",
    ],
    "2000030101": [
        "Middle Brother",
        "It shook sleepers awake at Yosemite Lodge and in Camp 4. They heard one fall. The earthquake instruments heard two, ten seconds apart.",
    ],
    "2009032801": [
        "Ahwiyah Point",
        "The largest fall in the park since 1982. A climber across the canyon saw the block slide down the wall in the dark as a long orange streak: rock striking sparks from rock.",
    ],
    "2010101103": [
        "El Capitan",
        "Climbers and visitors in the meadow watched a slab slide off in one piece and fall 650 feet to a ledge. The dust hung over the Valley for half an hour.",
    ],
    "2014061101": [
        "El Capitan",
        "A ranger was climbing the Nose by headlamp. There was a crack, then a long rumble off to the right, and a cloud of dust spread over the meadow.",
    ],
    "2015100901": [
        "Mount Watkins",
        "Two climbers asleep on a ledge woke to a rumble and a light show. They took it for lightning. It was sparks from falling rock.",
    ],
    "2016100701": [
        "Merced canyon, near Bunnell Point",
        "A wilderness ranger and the campers in Little Yosemite Valley all woke up. They felt the ground shake. Nobody could say just where the rock had come from.",
    ],
    "2017011201": [
        "Pohono Bridge",
        "A road crew was clearing trees that the storm had thrown down. Under the trees the road was smashed. It had not been the wind.",
    ],
    "2020062001": [
        "Porcelain Wall",
        "Hundreds of visitors watched slabs of up to 65 feet topple from the wall west of Half Dome on a warm evening. The rocks stopped above the Mirror Lake trail.",
    ],
    "2022111201": [
        "Middle Brother",
        "Campers and residents heard a loud rumble just after eleven at night. In the morning there were fresh boulders on both sides of the road, and two new scars.",
    ],
    "2024041501": [
        "John Muir Trail",
        "A camper in Upper Pines woke to a sound like a jet taking off. It lasted up to a minute, then came the roll of tumbling rocks.",
    ],
}
KIND = {"P": 0, "SM": 0, "SA": 0, "FT": 1, "TS": 2, "EQ": 3}  # water, frost, heat, earthquake; 4 other known; 5 unknown
rows, told, all_, day = [], {}, 0, datetime.date(2001, 1, 1)
hours = Counter()
for r in records("YOSE_RockFalls__0"):
    p = r["properties"]
    all_ += 1
    m = re.fullmatch(r"~?\s*(\d{1,2}):(\d\d)", str(p["TIME_PST"]).strip())
    if not m or not str(p["MONTH"]).isdigit():
        continue
    d = re.match(r"\d+", str(p["DAY"]))
    d = min(int(d[0]), 28 if int(p["MONTH"]) == 2 else 30) if d else 15
    when = (datetime.date(2001, int(p["MONTH"]), d) - day).days
    t = int(m[1]) % 24 * 60 + int(m[2])
    first = re.split(r"[,/ ]+", str(p["TRIGGERCON"]).strip())[0]
    kind = KIND.get(first, 5 if first in ("UNR", "UKN", "", "None") else 4)
    hours[t // 60] += 1
    if p["ID"] in TOLD:
        assert int(p["DEATHS"] or 0) == 0 and int(p["INJURIES"] or 0) == 0
        told[len(rows)] = [*TOLD[p["ID"]]]
    rows.append([t, when, int(p["YEAR"]), round(float(p["MEDVOL_CBM"] or 0)), kind, str(p["GENERALLOC"])])
assert len(told) == len(TOLD), set(TOLD) - set(told)
places = sorted({r[5] for r in rows})
for r in rows:
    r[5] = places.index(r[5])
json.dump(
    dict(all=all_, places=places, falls=rows, told=told),
    open(sys.argv[1], "w"),
    separators=(",", ":"),
    ensure_ascii=False,
)
print(all_, len(rows), "with an hour;", len(open(sys.argv[1]).read()), "bytes; kinds", Counter(r[4] for r in rows))
print(
    [hours[i] for i in range(24)],
    "afternoon 12-18:",
    sum(hours[i] for i in range(12, 18)),
    "night 0-6:",
    sum(hours[i] for i in range(6)),
)
print(
    "since 2010, by volume over 100 cubic meters:",
    [sum(1 for r in rows if r[0] // 60 == i and r[3] > 100) for i in range(24)],
)
print(
    "heat:",
    [sum(1 for r in rows if r[0] // 60 == i and r[4] == 2) for i in range(24)],
    Counter(1 + int(r[1] / 30.5) for r in rows if r[4] == 2),
)
