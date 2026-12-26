"""Shapes for the pictures of weed seeds: tubes, fine hairs, and nine kinds of seeds at their true size.

One unit is one centimeter. Every seed is built around the origin: it sits at the origin and points along +y, with +z away
from the cloth. A seed is a list of parts. A part is (name of a material, "mesh", points, faces) or
(name of a material, "hair", list of lines, radius at the root, radius at the tip).
Sizes: Flora of North America, the Jepson eFlora, and the seed keys of idtools.org.
"""

import numpy as np

GOLDEN = np.pi * (3 - np.sqrt(5))


def unit(v):
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def frames(line):
    """Two directions across a line at each of its points, without a twist."""
    t = unit(np.gradient(line, axis=0))
    a = np.cross(t[0], [0, 0, 1.0])
    if np.linalg.norm(a) < 1e-3:
        a = np.cross(t[0], [1.0, 0, 0])
    a = unit(a)
    out = np.empty_like(line)
    for i, d in enumerate(t):
        a = unit(a - d * (a @ d))
        out[i] = a
    return out, np.cross(t, out)


def tube(line, radius, sides=8, flat=1.0, close=True):
    """A tube along a line. radius: one number, or one for each point. flat: thickness as a part of the width."""
    line = np.asarray(line, float)
    n = len(line)
    radius = np.broadcast_to(radius, n)
    a, b = frames(line)
    turn = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    p = line[:, None] + radius[:, None, None] * (
        np.cos(turn)[None, :, None] * a[:, None] + flat * np.sin(turn)[None, :, None] * b[:, None]
    )
    p = p.reshape(-1, 3)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(sides), indexing="ij")
    k = (j + 1) % sides
    faces = np.stack([i * sides + j, i * sides + k, (i + 1) * sides + k, (i + 1) * sides + j], -1).reshape(-1, 4)
    if close:
        ends = np.array([line[0], line[-1]])
        m = len(p)
        p = np.vstack([p, ends])
        j = np.arange(sides)
        k = (j + 1) % sides
        first = np.stack([np.full(sides, m), k, j, j], -1)
        last = np.stack([np.full(sides, m + 1), (n - 1) * sides + j, (n - 1) * sides + k, (n - 1) * sides + k], -1)
        faces = np.vstack([faces, first, last])
    return p, faces


def join(parts):
    """Several (points, faces) as one."""
    p, f, n = [], [], 0
    for a, b in parts:
        p.append(a)
        f.append(b + n)
        n += len(a)
    return np.vstack(p), np.vstack(f)


def bend(start, direction, length, curl, n=6, down=(0, 0, 1)):
    """A line that leaves start in a direction and curls toward down."""
    t = np.linspace(0, 1, n)[:, None]
    return np.asarray(start) + unit(direction) * t * length + unit(down) * curl * length * t**2


def spindle(length, width, low=0.0, power=(0.8, 0.8), n=26, flat=1.0, sides=14, ribs=0, deep=0.0, sag=0.0):
    """A body along +y, pointed at both ends. low: y of its foot."""
    t = np.linspace(0, 1, n)
    r = (t ** power[0]) * ((1 - t) ** power[1])
    r = r / r.max() * width / 2
    line = np.c_[np.zeros(n), low + t * length, sag * np.sin(np.pi * t)]
    p, f = tube(line, np.maximum(r, 1e-4), sides, flat)
    if ribs:
        body = p[: n * sides].reshape(n, sides, 3)
        turn = np.linspace(0, 2 * np.pi, sides, endpoint=False)
        k = 1 - deep * (0.5 + 0.5 * np.cos(ribs * turn))
        body = line[:, None] + (body - line[:, None]) * k[None, :, None]
        p = np.vstack([body.reshape(-1, 3), p[n * sides :]])
    return p, f


# ---------- nine seeds
def cheatgrass(rng, awn=1.4, length=1.08):
    """One floret of cheatgrass: a slim husk with a rough, straight awn."""
    husk = spindle(length, 0.13, 0, (0.75, 0.9), flat=0.62, ribs=7, deep=0.16, sides=28, sag=0.03)
    inner = spindle(length * 0.86, 0.085, 0.04, (0.7, 0.9), flat=0.6, sides=10)
    inner[0][:, 2] += 0.045
    side = rng.normal(0, 0.05)
    t = np.linspace(0, 1, 16)
    line = np.c_[side * t**2, length * 0.93 + t * awn, 0.02 + 0.10 * t**2]
    bristle = tube(line, 0.010 * (1 - 0.72 * t), 6)
    hairs = []
    for _ in range(170):  # soft hairs on the edges of the husk, longer near its tip
        s = rng.uniform(0.15, 1) ** 0.7
        edge = 1 if rng.random() < 0.5 else -1
        w = 0.065 * min(1, 4 * s * (1 - s) + 0.12)
        at = np.array([edge * w * rng.uniform(0.5, 1), s * length * 0.97, rng.uniform(-0.01, 0.045)])
        hairs.append(bend(at, [edge * 0.8, 1.0, rng.uniform(0, 0.8)], rng.uniform(0.05, 0.13), 0.0, 4))
    for _ in range(120):  # the teeth of the awn
        s = rng.uniform(0, 0.95)
        at = np.array([np.interp(s, t, line[:, i]) for i in range(3)])
        a = rng.uniform(0, 2 * np.pi)
        hairs.append(bend(at, [0.55 * np.cos(a), 1, 0.55 * np.sin(a)], 0.022, 0, 3))
    beard = [bend([0, 0.03, 0], [rng.normal(0, 0.5), 0.6, rng.normal(0.1, 0.5)], 0.07, 0, 4) for _ in range(40)]
    return [
        ("husk", "mesh", *husk),
        ("pale", "mesh", *inner),
        ("awn", "mesh", *bristle),
        ("down", "hair", hairs + beard, 0.0016, 0.0005),
    ]


def plume(center, axis, rays, length, spread, rng, side=0.55, barbs=46, droop=0.25, start=0.02):
    """Feathery bristles that open like an umbrella. spread: angle between a ray and the axis, in radians."""
    axis = unit(axis)
    a = unit(np.cross(axis, [0.3, 0.1, 1.0]))
    b = np.cross(axis, a)
    lines, fine = [], []
    for i in range(rays):
        turn = i * GOLDEN + rng.normal(0, 0.08)
        lean = spread * rng.uniform(0.82, 1.08)
        out = a * np.cos(turn) + b * np.sin(turn)
        size = length * rng.uniform(0.86, 1.04)
        t = np.linspace(0, 1, 12)[:, None]
        ray = (
            center
            + out * start
            + size
            * (
                t * (axis * np.cos(lean) + out * np.sin(lean))
                + droop * t**2 * (out * np.cos(lean) - axis * np.sin(lean)) * 0.6
            )
        )
        lines.append(ray)
        across = unit(np.cross(ray[-1] - ray[0], out + axis * 0.3))
        for _ in range(barbs):
            s = rng.uniform(0.06, 0.97)
            at = np.array([np.interp(s, t[:, 0], ray[:, k]) for k in range(3)])
            ahead = unit(ray[min(11, int(s * 11) + 1)] - ray[int(s * 11)])
            way = 1 if rng.random() < 0.5 else -1
            fine.append(
                bend(
                    at,
                    across * way * 0.9 + ahead * 0.75 + rng.normal(0, 0.16, 3),
                    side * rng.uniform(0.6, 1.1) * (1 - 0.45 * s),
                    0,
                    4,
                )
            )
    return lines, fine


def bullthistle(rng):
    body = spindle(0.42, 0.155, -0.42, (0.62, 0.42), flat=0.62, sides=36, n=36, sag=0.02)
    rim = tube(
        np.c_[
            0.045 * np.cos(np.linspace(0, 2 * np.pi, 20)),
            np.zeros(20) + 0.004,
            0.03 * np.sin(np.linspace(0, 2 * np.pi, 20)),
        ],
        0.008,
        6,
    )
    rays, fine = plume(np.array([0, 0.01, 0.0]), [0, 1, 0.12], 74, 2.35, 0.62, rng, side=0.55, barbs=52)
    return [
        ("thistle", "mesh", *body),
        ("pale", "mesh", *rim),
        ("silk", "hair", rays, 0.0040, 0.0012),
        ("silk", "hair", fine, 0.0011, 0.0005),
    ]


def salsify(rng):
    """The large parachute of yellow salsify. Its feathery rays are woven into each other."""
    body = spindle(1.35, 0.17, -2.7, (0.7, 0.8), sides=30, ribs=10, deep=0.28, n=40)
    p = body[0]
    p[:, 0] += 0.012 * np.sin(p[:, 1] * 60)
    beak = tube(
        np.c_[np.zeros(14), np.linspace(-1.45, 0.02, 14), 0.02 * np.sin(np.linspace(0, 3, 14))],
        np.linspace(0.030, 0.026, 14),
        8,
    )
    cup = tube(
        np.c_[np.zeros(6), np.linspace(-0.05, 0.05, 6), np.zeros(6)], [0.028, 0.05, 0.065, 0.065, 0.05, 0.01], 14
    )
    axis = np.array([0, 1.0, 0])
    a, b = np.array([1.0, 0, 0]), np.array([0, 0, 1.0])
    lines, fine = [], []
    n = 23
    for i in range(n):
        turn = 2 * np.pi * i / n + rng.normal(0, 0.03)
        out = a * np.cos(turn) + b * np.sin(turn)
        across = a * -np.sin(turn) + b * np.cos(turn)
        size = 2.6 * rng.uniform(0.94, 1.04)
        t = np.linspace(0, 1, 14)[:, None]
        ray = out * 0.05 + size * (out * np.sin(1.12) * t + axis * np.cos(1.12) * t * (1.15 - 0.42 * t))
        lines.append(ray)
        for _ in range(150):
            s = rng.uniform(0.05, 0.86)
            at = np.array([np.interp(s, t[:, 0], ray[:, k]) for k in range(3)])
            way = 1 if rng.random() < 0.5 else -1
            gap = 2 * np.pi / n * s * size * 0.92
            fine.append(
                bend(
                    at,
                    across * way + out * rng.uniform(0.15, 0.9) + axis * rng.normal(0.05, 0.12),
                    max(0.18, gap) * rng.uniform(0.75, 1.5),
                    0,
                    4,
                )
            )
    return [
        ("salsify", "mesh", *body),
        ("salsify", "mesh", *beak),
        ("pale", "mesh", *cup),
        ("silk", "hair", lines, 0.0075, 0.0022),
        ("silk", "hair", fine, 0.0012, 0.0007),
    ]


def starthistle(rng, plumed=True):
    body = spindle(0.25, 0.115, -0.25, (0.5, 0.36), flat=0.78, sides=40, n=32)
    parts = [("star" if plumed else "stardark", "mesh", *body)]
    if plumed:
        hairs = []
        for i in range(64):
            turn = i * GOLDEN
            lean = rng.uniform(0.25, 0.95)
            d = [np.sin(lean) * np.cos(turn), np.cos(lean), np.sin(lean) * np.sin(turn) * 0.8]
            at = [0.035 * np.cos(turn), -0.005, 0.028 * np.sin(turn)]
            hairs.append(bend(at, d, rng.uniform(0.2, 0.46), 0.02, 5))
        parts.append(("silk", "hair", hairs, 0.0036, 0.0014))
    return parts


def hedgeparsley(rng):
    """A bur of field hedge parsley: two halves, covered with prickles that end in a hook."""
    halves = []
    for way in (-1, 1):
        p, f = spindle(0.40, 0.17, -0.20, (0.5, 0.55), sides=18, n=22)
        p[:, 2] = p[:, 2] * 0.8 + way * 0.05
        halves.append((p, f))
    prickles = []
    for i in range(520):
        y = rng.uniform(-0.18, 0.18)
        turn = rng.uniform(0, 2 * np.pi)
        w = 0.085 * (1 - (y / 0.215) ** 2) ** 0.5
        out = np.array([np.cos(turn), 0, np.sin(turn)])
        at = np.array([out[0] * w, y, out[2] * (w * 0.8 + 0.05)])
        d = unit(
            out * np.sqrt(max(0.05, 1 - (y / 0.2) ** 2)) + np.array([0, 0.18 + 4.6 * y, 0]) + rng.normal(0, 0.15, 3)
        )
        line = bend(at, d, rng.uniform(0.070, 0.125), 0.10, 6, down=(0, 1, 0))
        prickles.append(np.vstack([line, line[-1] + np.array([d * 0.005 - [0, 0.007, 0], d * 0.001 - [0, 0.015, 0]])]))
    return [("bur", "mesh", *join(halves)), ("prickle", "hair", prickles, 0.0056, 0.0020)]


def filaree(rng, turns=5.5, arm=1.9):
    """A seed of redstem filaree. Its tail is a corkscrew that winds when dry and unwinds when wet."""
    body = spindle(0.56, 0.125, 0, (0.95, 0.42), sides=16, n=24)
    n = 170
    s = np.linspace(0, 1, n)
    coil = 1.25
    r = 0.105 * (1 - 0.35 * s) * np.minimum(1, s * 9)
    screw = np.c_[r * np.cos(2 * np.pi * turns * s), 0.55 + coil * s, r * np.sin(2 * np.pi * turns * s)]
    last = screw[-1]
    way = unit([1.0, 0.18, 0.35])
    t = np.linspace(0, 1, 26)[1:, None]
    tail = (
        last
        + way * arm * t
        + np.array([0, 0.55, 0.0]) * (t**2) * 0.8
        + unit(screw[-1] - screw[-2]) * 0.10 * np.sin(np.pi * np.minimum(1, t * 3)) * 0.4
    )
    line = np.vstack([screw, tail])
    size = np.r_[np.linspace(0.030, 0.017, n), np.linspace(0.017, 0.005, len(tail))]
    cord = tube(line, size, 8, flat=0.7)
    hairs = []
    for _ in range(210):  # stiff brown hairs on the body point back, like the barbs of an arrow
        y = 0.56 * rng.uniform(0.08, 1)
        w = 0.0625 * min(1, (y / 0.56) ** 0.9 * 1.3)
        a = rng.uniform(0, 2 * np.pi)
        out = np.array([np.cos(a), 0, np.sin(a)])
        hairs.append(bend(out * w + [0, y, 0], out * 0.55 + np.array([0, 0.95, 0]), rng.uniform(0.07, 0.15), 0, 4))
    long = []
    for _ in range(70):  # long hairs along the coil
        k = int(rng.uniform(0.05, 1) * (n - 1))
        out = unit([screw[k, 0], 0.15, screw[k, 2]])
        long.append(bend(screw[k], out + rng.normal(0, 0.25, 3), rng.uniform(0.2, 0.45), 0.05, 6))
    return [
        ("filaree", "mesh", *body),
        ("tail", "mesh", *cord),
        ("brown", "hair", hairs, 0.0028, 0.0010),
        ("brown", "hair", long, 0.0022, 0.0008),
    ]


def wallbarley(rng):
    """Three spikelets of wall barley, which break off together. Every awn is rough like a file."""
    parts, awns, teeth = [], [], []
    for k, (x, lean, size) in enumerate([(0, 0, 0.98), (-0.13, -0.20, 0.92), (0.13, 0.20, 0.92)]):
        low = 0 if k == 0 else 0.16
        p, f = spindle(size, 0.165 if k == 0 else 0.13, low, (0.6, 0.95), flat=0.6, sides=22, ribs=5, deep=0.14, n=24)
        c, s = np.cos(-lean), np.sin(-lean)
        p = np.c_[p[:, 0] * c - p[:, 1] * s, p[:, 0] * s + p[:, 1] * c, p[:, 2]]
        p[:, 0] += x * 0.45
        parts.append((p, f))
        tip = np.array([x * 0.45 + np.sin(lean) * (low + size * 0.95), np.cos(lean) * (low + size * 0.95), 0])
        root = np.array([x * 0.45 + np.sin(lean) * low * 1.1, np.cos(lean) * low * 1.1, 0])
        long = [(tip, lean, rng.uniform(2.7, 3.3) if k == 0 else rng.uniform(2.9, 3.6), 0.012)]
        for way in (-1, 1):  # two thin glumes with awns of their own
            long.append(
                (root + [way * 0.075, 0.05, 0.02], lean + way * rng.uniform(0.07, 0.16), rng.uniform(2.1, 2.8), 0.009)
            )
        for at, angle, reach, thick in long:
            t = np.linspace(0, 1, 20)
            line = (
                at
                + np.c_[
                    np.sin(angle) * t * reach + 0.10 * angle * t**2 * reach,
                    np.cos(angle) * t * reach,
                    rng.normal(0.05, 0.05) * t**2 * reach,
                ]
            )
            awns.append(tube(line, thick * (1 - 0.75 * t), 6))
            for _ in range(int(reach * 60)):
                s = rng.uniform(0.02, 0.96)
                p0 = np.array([np.interp(s, t, line[:, i]) for i in range(3)])
                a = rng.uniform(0, 2 * np.pi)
                teeth.append(
                    bend(
                        p0,
                        np.array([np.sin(angle), np.cos(angle), 0]) + 0.6 * np.array([np.cos(a), 0, np.sin(a)]),
                        0.026,
                        0,
                        3,
                    )
                )
    edge = []
    for _ in range(150):
        s = rng.uniform(0.1, 0.8)
        way = 1 if rng.random() < 0.5 else -1
        edge.append(bend([way * 0.09, s, 0.02], [way, 0.9, 0.3], rng.uniform(0.05, 0.12), 0, 4))
    return [
        ("barley", "mesh", *join(parts)),
        ("awn", "mesh", *join(awns)),
        ("down", "hair", teeth, 0.0022, 0.0006),
        ("down", "hair", edge, 0.0016, 0.0005),
    ]


def burclover(rng):
    """The coiled pod of burclover, with two rows of hooked spines on its edge."""
    turns, n = 3.7, 240
    s = np.linspace(0, 1, n)
    grow = np.minimum(1, np.minimum(s, 1 - s) * 4.5 + 0.5)
    a = 2 * np.pi * turns * s
    out = np.c_[np.cos(a), np.sin(a), 0 * a]
    y = 0.40 * (s - 0.5)
    # the pod is a flat band: its wide side points away from the axis, and it winds up like a spring
    ring = np.array(
        [
            [0.02, 0.0],
            [0.07, 0.030],
            [0.16, 0.040],
            [0.225, 0.030],
            [0.262, 0.012],
            [0.262, -0.012],
            [0.225, -0.030],
            [0.16, -0.040],
            [0.07, -0.030],
        ]
    )
    veins = 1 + 0.16 * np.cos(a * 11)[:, None] * (np.abs(ring[:, 0] - 0.14) < 0.08)[None]
    p = out[:, None] * (ring[None, :, 0] * grow[:, None])[..., None]
    p[..., 2] = y[:, None] + ring[None, :, 1] * veins
    k = len(ring)
    i, j = np.meshgrid(np.arange(n - 1), np.arange(k), indexing="ij")
    faces = np.stack([i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j], -1).reshape(-1, 4)
    band = (p.reshape(-1, 3), faces)
    spines = []
    many = int(turns * 15)
    for i in range(many):
        q = (i + 0.5) / many
        b = 2 * np.pi * turns * q
        r = 0.255 * np.interp(q, s, grow)
        for way in (-1, 1):
            away = np.array([np.cos(b), np.sin(b), 0])
            on = np.array([-np.sin(b), np.cos(b), 0])
            at = away * r + [0, 0, np.interp(q, s, y) + way * 0.012]
            d = unit(away + np.array([0, 0, way * 0.42]) + on * rng.normal(0.08, 0.1))
            stem = bend(at, d, rng.uniform(0.15, 0.22), 0.05, 6, down=on)
            hook = stem[-1] + np.array([d * 0.014 + on * 0.010, d * 0.012 + on * 0.028, d * -0.006 + on * 0.036])
            spines.append(np.vstack([stem, hook]))
    return [("clover", "mesh", *band), ("spine", "hair", spines, 0.0105, 0.0038)]


def mullein(rng):
    """A seed of mullein, less than a millimeter long."""
    # wavy ridges with rows of pits between them
    p, f = spindle(0.075, 0.046, -0.037, (0.45, 0.4), sides=48, n=34)
    body = p[: 34 * 48].reshape(34, 48, 3)
    turn, along = np.linspace(0, 2 * np.pi, 48, endpoint=False)[None], np.linspace(0, 1, 34)[:, None]
    wave = 0.5 + 0.5 * np.cos(9 * turn + 0.5 * np.sin(along * 40))
    pits = (0.5 + 0.5 * np.sin(along * 62 + rng.uniform(0, 6))) * (1 - wave)
    body[..., [0, 2]] *= (1 - np.sin(np.pi * along) ** 0.5 * (0.07 * (1 - wave) + 0.10 * pits))[..., None]
    return [("mullein", "mesh", np.vstack([body.reshape(-1, 3), p[34 * 48 :]]), f)]


SEEDS = {
    "cheatgrass": cheatgrass,
    "bullthistle": bullthistle,
    "salsify": salsify,
    "starthistle": starthistle,
    "hedgeparsley": hedgeparsley,
    "filaree": filaree,
    "wallbarley": wallbarley,
    "burclover": burclover,
    "mullein": mullein,
}
