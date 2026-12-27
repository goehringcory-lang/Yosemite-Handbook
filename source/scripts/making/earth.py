"""The slice of the Earth: ocean, sinking plate, mantle, crust, volcanoes, magma, and granite. One model for the chapters
sea, plate, first, repeat, quiet, worn, and tilt.   One unit = 10 km."""

import math
import numpy as np
from numba import njit, prange
from skimage.measure import marching_cubes
import kit
from kit import Mat, Mesh, S
from story import *

REL = np.load("data/relief.npz")
XS, YS = REL["xs"], REL["ys"]
NX, NY = len(XS), len(YS)
from relief import VOLCANOES

GX, GY = np.meshgrid(XS, YS)
CONES = REL["cones"]
ARC = REL["arc"]
WORN = REL["worn"]
LOW = REL["low"]
NOW = REL["now"]
from relief import noise as _noise
from scipy.ndimage import map_coordinates as _mc

_u = _noise((1600, 4500), (90, 34, 12), (0.045, 0.03, 0.016), 71)  # low swells of the coastal plain, on .1 km squares
ROUGH = _mc(_u, [(GY + 1) * 10, (GX + 21) * 10], order=1, mode="nearest").astype("f4")
TALL, WET = 4.4, 2.2


def early():
    """The land of today with most of each canyon filled again: the Sierra Nevada while it still tilts."""
    from scipy.ndimage import grey_closing, gaussian_filter

    i0, i1 = np.searchsorted(XS, [190, 300])
    j1 = int(np.searchsorted(YS, 62))
    a = NOW[:j1, i0:i1]
    dx, dy = np.diff(XS[i0:i1]).mean(), np.diff(YS[:j1]).mean()
    c = grey_closing(a, size=(int(13 / dy) | 1, int(13 / dx) | 1), mode="nearest")
    c = np.maximum(gaussian_filter(c, (2 / dy, 2 / dx)), a)
    X, Y = GX[:j1, i0:i1], GY[:j1, i0:i1]
    o = NOW.copy()
    o[:j1, i0:i1] = a + 0.65 * (c - a) * smooth(200, 214, X) * smooth(291, 283, X) * smooth(60, 44, Y)
    return o.astype("f4")


EARLY = early()


def cone(q, wide=1.0):
    """One volcano on the grid of the land: where it stands and its height in km. wide: drawn broader in views from far away."""
    a, b, r, z = VOLCANOES[q][:4]
    r = r * wide
    i = slice(int(np.searchsorted(XS, a - r * 1.2)), int(np.searchsorted(XS, a + r * 1.2)) + 1)
    j = slice(int(np.searchsorted(YS, b - r * 1.2)), int(np.searchsorted(YS, b + r * 1.2)) + 1)
    X, Y = GX[j, i], GY[j, i]
    d = np.hypot(X - a, Y - b)
    g = np.arctan2(Y - b, X - a)
    u = np.clip(d / (r * (1 + 0.09 * np.sin(3 * g + q) + 0.05 * np.sin(7 * g + 2 * q))), 0, 1)
    n = ROUGH[j, i] * 14
    gully = 1 - 0.16 * np.abs(np.sin(g * (8 + q % 3) + n * u)) * np.maximum(0, np.sin(np.pi * u)) ** 0.8
    return j, i, np.maximum(0, z * ((1 - u) ** 1.5 * gully - 0.11 * np.exp(-((d / (0.085 * r)) ** 2))))


# ---------- the granites: place, size, and the age at which each batch arrives
def ring(n, rx, rz, r, a, b, turn):
    return [
        dict(a=turn + i * 2.4, rx=rx, rz=rz, r=r * (0.92 + 0.16 * ((i * 0.618) % 1)), at=a + (b - a) * i / max(1, n - 1))
        for i in range(n)
    ]


spot = lambda x, z, r, at: dict(x=x, z=z, r=r, at=at)
HEART = (259.5, 9.8)
GRANITES = [
    dict(
        name="Older granites",
        color=(0.33, 0.29, 0.22),
        keep=9.0,
        batches=[
            spot(270, 13.6, 3.2, 183),
            spot(232, 16, 3.0, 178),
            spot(275.8, 10.2, 3.1, 173),
            spot(224, 12.6, 3.1, 163),
            spot(280.5, 13.8, 3.2, 152),
            spot(248.5, 16, 2.7, 148),
            spot(273, 7.4, 2.2, 146),
        ],
    ),
    dict(
        name="Foothill granites",
        color=(0.44, 0.37, 0.255),
        keep=6.5,
        batches=[
            spot(230.2, 9.4, 3.0, 121),
            spot(234.2, 12.4, 3.2, 118),
            spot(228.9, 13.6, 3.0, 114.5),
            spot(233.6, 7.2, 2.6, 111),
            spot(236.4, 9.8, 2.6, 107.5),
        ],
    ),
    dict(
        name="El Capitan Granite",
        color=(0.60, 0.53, 0.42),
        keep=4.2,
        batches=[
            spot(241.0, 8.6, 2.9, 106.6),
            spot(243.9, 11.2, 3.0, 106),
            spot(240.9, 13.2, 2.8, 105.3),
            spot(245.2, 7.7, 2.3, 104.6),
        ],
    ),
    dict(name="", color=(0.38, 0.335, 0.28), keep=2.6, batches=[spot(247.9, 13.4, 2.6, 101.5), spot(249.2, 9.6, 2.2, 99.4)]),
    dict(name="Kuna Crest", color=(0.150, 0.175, 0.205), keep=1.3, heart=True, batches=ring(9, 9.2, 4.1, 2.5, 95.2, 93.2, 0.4)),
    dict(name="Half Dome", color=(0.34, 0.365, 0.385), keep=1.3, heart=True, batches=ring(9, 5.4, 2.5, 2.35, 92.8, 88.8, 1.3)),
    dict(
        name="Cathedral Peak",
        large=True,
        color=(0.66, 0.50, 0.42),
        keep=1.2,
        heart=True,
        batches=ring(6, 2.5, 1.2, 1.95, 88.3, 86.4, 0.2),
    ),
    dict(name="Johnson", color=(0.80, 0.72, 0.62), keep=1.1, heart=True, batches=ring(1, 0, 0, 1.35, 85.4, 85.4, 0)),
]
ALL = [dict(b, keep=g["keep"], heart=g.get("heart", False), kind=i) for i, g in enumerate(GRANITES) for b in g["batches"]]
for b in ALL:
    b["x"], b["z"] = (
        (HEART[0] + b["rx"] * math.cos(b["a"]), HEART[1] + b["rz"] * math.sin(b["a"])) if b["heart"] else (b["x"], b["z"])
    )
COME = 1.5  # seconds that a new batch takes to arrive
for b in ALL:
    b["t"] = moment(b["at"])
for b in ALL:
    b["later"] = [
        (q, 1.0 if q is b else 0.7 * math.exp(-((q["x"] - b["x"]) ** 2 + (q["z"] - b["z"]) ** 2) / 26))
        for q in ALL
        if q["at"] <= b["at"]
    ]
come = lambda b, t: float(smooth(0, COME, t - b["t"]))  # from 0 to 1 while a batch arrives


def cooling(t):
    """The age that the heat follows. After the last granite the years run fast, but the rock still needs seconds to cool."""
    return max(ago(t), 84.5 - 0.95 * (t - TO["repeat"])) if t > TO["repeat"] else ago(t)


def heat_of(b, t):
    """How hot one body of rock is at one second: its own heat, and the heat of later batches near it."""
    now = cooling(t)
    return min(
        1.05,
        sum(
            w * math.exp(-max(0.0, q["at"] - now) / q["keep"]) * (1.0 if q is b else come(q, t))
            for q, w in b["later"]
            if t > q["t"]
        ),
    )


_path = sorted((b["t"], b["x"], b["z"]) for b in ALL)
_spots = {}


def hot_spot(t):
    """The middle of everything that is hot at one second (km east, km deep), and how much there is of it, from 0 to 1."""
    k = round(t, 3)
    if k not in _spots:
        w, x, z = 0.12, *[float(np.interp(t, [q[0] for q in _path], [q[i] for q in _path])) for i in (1, 2)]
        x *= w
        z *= w
        n = 0.0
        for b in ALL:
            if t > b["t"]:
                h = heat_of(b, t) * come(b, t)
                h = h * h
                n += h
                w += h
                x += h * b["x"]
                z += h * b["z"]
        _spots[k] = (x / w, z / w, min(1.0, n / 1.7))
    return _spots[k]


def warmth(x, z, t):
    """How hot the rock around one place is at one second."""
    return sum(heat_of(b, t) * come(b, t) * math.exp(-((x - b["x"]) ** 2 + (z - b["z"]) ** 2) / 22) for b in ALL if t > b["t"])


# ---------- the state of the world at one second of the film
class State:
    def __init__(s, t, width):
        s.t = t
        s.now = n = ago(t)
        s.width = width  # width of the view in km
        g = lambda a, b: gone(n, a, b)
        s.close = 1 - float(smooth(math.log(64), math.log(190), math.log(width)))
        s.tall = mix(TALL, 1.7, s.close) * (1 + 0.16 * float(smooth(0, 1, g(10, 5.4))))
        s.wet = WET
        s.wide = mix(1.5, 1.0, s.close)
        s.dive = float(smooth(0, 1, g(219, 186)))
        s.flat = float(smooth(0, 1, g(83, 67)))
        s.tilt = float(smooth(0, 1, g(10, 5.4)))
        s.worn = float(
            smooth(0, 1, np.interp(-n, (-80, -65, -50, -16.9), (0, 0.227, 0.711, 1)))
        )  # the granite reaches daylight about 50 million years ago
        s.fire = g(204, 189) * (1 - g(85, 80))
        s.removed = s.worn * 8.6
        s.fill = float(
            smooth(0, 1, np.interp(-n, (-84, -65, -50, -13.5), (0, 0.264, 0.707, 1)))
        )  # the sea in the west fills with mud and sand

    def lift(s, x):  # how far the rock has risen; the tilt is drawn as steep as the land above it
        x = np.asarray(x, "f8")
        k = mix(2.6, 1.3, s.close)
        return s.removed + s.tilt * k * (2.9 * np.clip((x - HINGE) / (CREST - HINGE), 0, 1) * (x <= CREST) - (x > CREST) * 1.2)

    def grown(s, v):  # how much of a volcano stands
        x, y, r, z, a, b = v
        n = s.now
        up = float(smooth(0, 1, gone(n, a, a - 24 if a > 120 else a - 6))) * (0.88 + 0.12 * math.sin(n * 0.35 + x))
        return up * (1 - 0.55 * float(smooth(0, 1, gone(n, b, b - 26))) * (b > 86))

    def plate(s, l, d):
        bend = 105.0
        deg = mix(mix(1.0, 50.0, float(smooth(0, 0.35, s.dive))), 9.0, s.flat)
        R = bend / math.radians(deg)
        floor = 4.4 * s.wet
        l, d = np.broadcast_arrays(np.asarray(l, "f8"), np.asarray(d, "f8"))
        a = np.clip(l, 0, bend) / R
        r = R - d
        rest = np.maximum(0, l - bend)
        return np.where(l < 0, TRENCH + l, TRENCH + r * np.sin(a) + rest * np.cos(a)), np.where(
            l < 0, floor + d, floor + R - r * np.cos(a) + rest * np.sin(a)
        )

    def land(s):
        """Heights of the whole top, in km, and how it looks: share of worn land, of today's land."""
        n = s.now
        g = lambda a, b: gone(n, a, b)
        x = GX + 5 * np.sin(GY * 0.061) + 2.4 * np.sin(GY * 0.17 + 1) + 1.1 * np.sin(GY * 0.43)
        x = np.where(GY < 1, GX + 1 * np.sin(1), x)
        trench = -3.4 * s.dive * (1 - 0.6 * s.flat) * np.exp(-(((GX - TRENCH) / 9) ** 2)) * (1 - s.fill)
        sea = (
            mix(mix(-4.3, 0.1, smooth(TRENCH + 4, 160, x)), np.minimum(0.17, mix(-4.3, 0.6, smooth(60, 108, x))), s.fill) + trench
        )
        rough = ROUGH
        s.ash = np.zeros_like(GX, "f4")
        old = float(smooth(0, 0.16, s.worn))
        if old < 1:
            arc = ARC * float(smooth(0, 1, g(216, 150)))
            top = arc.copy()
            for q, v in enumerate(VOLCANOES):
                k = s.grown(v)
                if k > 0:
                    j, i, c = cone(q, s.wide)
                    top[j, i] = np.maximum(top[j, i], arc[j, i] * 0.6 + c * k)
                    s.ash[j, i] = np.maximum(s.ash[j, i], np.clip((c * k - 0.45) / 0.9, 0, 1) * (1 - old))
        if old > 0:
            k = min(19.999, s.worn**0.8 * 20)
            i = int(k)
            cut = mix(WORN[i], WORN[i + 1], k - i) * (1 - 0.84 * s.worn)
            top = mix(top, cut, old) if old < 1 else cut
        if s.tilt > 0:
            top = mix(LOW * 0.2 / 0.8, EARLY, s.tilt)
        shore = smooth(150, 186, x)
        h = sea * (1 - shore) + (np.maximum(top, 0.17) + rough * 0.35) * shore
        if s.tilt > 0:
            h = mix(h, np.maximum(EARLY, 0.02), s.tilt * smooth(100, 150, GX))
        return h.astype("f4")

    def up(s, h):
        return np.where(h > 0, h * s.tall, h * s.wet) / 10.0


base_of = lambda x: mix(14.0, 44.0, smooth(130, 212, x))
CUT = [(q, v) for q, v in enumerate(VOLCANOES) if v[1] < 5]  # the volcanoes that the cut face runs through


# ---------- magma: soft drops that run together, cut out of a cloud of numbers
@njit(parallel=True, cache=True)
def cloud(nx, ny, nz, x0, y0, z0, c, cy, B):
    """B: drops of (x, y, z, reach x, reach y, reach z, heat). Gives the sum of the drops and their heat at each point."""
    f = np.zeros((nx, ny, nz), np.float32)
    q = np.zeros((nx, ny, nz), np.float32)
    for i in prange(nx):
        x = x0 + i * c
        for b in range(B.shape[0]):
            dx = (x - B[b, 0]) / B[b, 3]
            if dx * dx >= 1:
                continue
            j0 = max(0, int((B[b, 1] - B[b, 4] - y0) / cy))
            j1 = min(ny, int((B[b, 1] + B[b, 4] - y0) / cy) + 2)
            k0 = max(0, int((B[b, 2] - B[b, 5] - z0) / c))
            k1 = min(nz, int((B[b, 2] + B[b, 5] - z0) / c) + 2)
            for j in range(j0, j1):
                dy = (y0 + j * cy - B[b, 1]) / B[b, 4]
                for k in range(k0, k1):
                    dz = (z0 + k * c - B[b, 2]) / B[b, 5]
                    u = 1 - dx * dx - dy * dy - dz * dz
                    if u > 0:
                        v = u * u
                        f[i, j, k] += v
                        q[i, j, k] += v * B[b, 6]
    return f, q


EDGE, REACH = 0.35, 1.56


def drops_mesh(B, c, cy=None):
    """The skin around the drops: points in km (x, y, depth), triangles, heat."""
    B = np.asarray(B, "f4").reshape(-1, 7)
    cy = cy or c
    lo = (B[:, :3] - B[:, 3:6]).min(0) - 2 * c
    hi = (B[:, :3] + B[:, 3:6]).max(0) + 2 * c
    hi[1] = min(hi[1], 1.5)
    n = [int((hi[0] - lo[0]) / c) + 2, int((hi[1] - lo[1]) / cy) + 2, int((hi[2] - lo[2]) / c) + 2]
    f, q = cloud(*n, *[float(v) for v in lo], c, cy, B)
    if f.max() <= EDGE:
        return None
    v, t, _, _ = marching_cubes(f, EDGE, spacing=(c, cy, c))
    i = np.clip(np.round(v / (c, cy, c)).astype(int), 0, np.array(n) - 1)
    from scipy.ndimage import map_coordinates

    w = (v / (c, cy, c)).T
    heat = map_coordinates(q, w, order=1) / np.maximum(map_coordinates(f, w, order=1), 1e-3)
    return v + lo, t[:, ::-1], heat


if __name__ == "__main__":
    for t in (3, 12, 20, 30, 50, 64, 72, 81):
        s = State(t, 200)
        h = s.land()
        print(
            t,
            round(s.now, 1),
            "dive",
            round(s.dive, 2),
            "worn",
            round(s.worn, 2),
            "tilt",
            round(s.tilt, 2),
            "land",
            h.min(),
            h.max(),
        )
