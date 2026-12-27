"""The clock and the places of the film "How Yosemite formed".

The film runs from second 0 to LENGTH. ago(t) gives the age in millions of years. Places are in kilometers: x runs from the
ocean in the west to the desert in the east, y from the cut face into the picture (to the northwest), z down from sea level.
The same chapters, ages, and granites stand in app/src/making/story.js of the handbook."""

import math
import numpy as np

clamp = lambda v, a=0.0, b=1.0: np.clip(v, a, b)


def smooth(a, b, v):
    t = np.clip((np.asarray(v, "f8") - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


mix = lambda a, b, k: a + (b - a) * k


def follow(keys, p):
    if p <= keys[0][0]:
        return keys[0][1]
    for (a, u), (b, v) in zip(keys, keys[1:]):
        if p <= b:
            return u + (v - u) * float(smooth(a, b, p)) if b > a else v
    return keys[-1][1]


# id, seconds, ages at both ends (or a list of [share of the chapter, age])
CHAPTERS = [
    ("sea", 9.0, [(0, 500), (1, 220)]),
    ("plate", 18.0, [(0, 220), (1, 122)]),
    ("first", 13.0, [(0, 122), (1, 97)]),
    ("repeat", 21.0, [(0, 97), (1, 84.5)]),
    ("quiet", 7.0, [(0, 84.5), (1, 65)]),
    ("worn", 9.0, [(0, 65), (0.58, 50), (1, 10)]),  # the granite reaches daylight at .58
    ("tilt", 8.0, [(0, 10), (1, 5)]),
    ("river", 8.0, [(0, 5), (1, 2.5)]),
    (
        "ice",
        24.0,
        [
            (0, 2.5),
            (0.03, 1.2),
            (0.20, 0.95),
            (0.27, 0.87),
            (0.38, 0.75),
            (0.48, 0.2),
            (0.58, 0.15),
            (0.62, 0.14),
            (0.70, 0.11),
            (0.72, 0.035),
            (0.83, 0.021),
            (0.87, 0.0195),
            (0.98, 0.0155),
            (1, 0.015),
        ],
    ),
    ("today", 12.0, [(0, 0.015), (1, 0)]),
]
FROM, TO = {}, {}
_t = 0.0
for _id, _s, _ in CHAPTERS:
    FROM[_id] = _t
    _t += _s
    TO[_id] = _t
LENGTH = _t
at = lambda c, k=0.0: FROM[c] + (TO[c] - FROM[c]) * k


def chapter(t):
    return next((c for c, _, _ in CHAPTERS if t < TO[c]), CHAPTERS[-1][0])


def ago(t):
    c = chapter(t)
    k = min(1.0, (t - FROM[c]) / (TO[c] - FROM[c]))
    keys = next(a for i, _, a in CHAPTERS if i == c)
    for (a, u), (b, v) in zip(keys, keys[1:]):
        if k <= b:
            return u + (v - u) * (k - a) / (b - a)
    return keys[-1][1]


_ts = np.linspace(0, LENGTH, 12001)
_as = np.array([ago(v) for v in _ts])
moment = lambda age: float(np.interp(-age, -_as, _ts))  # the second at which the film shows an age
gone = lambda now, a, b: float(np.clip((a - now) / (a - b), 0, 1))  # from 0 at age a to 1 at age b

TRENCH, HINGE, CREST = 96.0, 176.0, 286.0

if __name__ == "__main__":
    print("length", LENGTH)
    [print(c, FROM[c], TO[c]) for c, _, _ in CHAPTERS]
