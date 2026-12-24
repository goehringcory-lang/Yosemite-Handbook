"""Climbing gear, modeled in meters: carabiners, quickdraws, bolts, cams, nuts, webbing ladders, pads, bags.
Every function gives a list of (points, faces, material name). put() turns, moves, and adds them to the scene."""

import math

import numpy as np

import kit3d as k

MAT = {}


def mats():
    """The materials, made once for every scene."""
    MAT.clear()
    MAT.update(
        steel=k.plain('steel', (0.42, 0.43, 0.44), 0.32, 1.0),
        alu=k.plain('aluminum', (0.70, 0.71, 0.72), 0.28, 1.0),
        wire=k.plain('wire', (0.50, 0.50, 0.50), 0.35, 1.0),
        dark=k.plain('dark metal', (0.10, 0.10, 0.11), 0.4, 0.9),
        black=k.cloth('black web', (0.018, 0.018, 0.02), 1300),
        plastic=k.plain('plastic', (0.02, 0.02, 0.022), 0.45),
    )
    for n, c in dict(
        red='#b3261e',
        blue='#1d5fa8',
        gold='#c98a12',
        green='#2c7a45',
        purple='#5b3a9e',
        orange='#d8531b',
        teal='#0f7c80',
        grey='#6b7075',
        white='#d9d6cc',
    ).items():
        MAT[n] = k.plain('anodized ' + n, tuple(v * 0.85 for v in k.hexcol(c)), 0.32, 0.85)
        MAT['w_' + n] = k.cloth('web ' + n, k.hexcol(c), 1300)
        MAT['p_' + n] = k.plain('painted ' + n, k.hexcol(c), 0.45)
    return MAT


def put(parts, at=(0, 0, 0), R=None, scale=1.0, bev=0.0, sub=0, name='gear'):
    R = np.eye(3) if R is None else R
    out = []
    for q in parts:
        v, f, m = q[:3]
        smooth = q[3] if len(q) > 3 else True
        o = k.mesh(name, np.asarray(v) * scale @ R.T + np.asarray(at, float), f, MAT[m], smooth)
        if bev and not smooth:
            k.bevel(o, bev)
        if sub and smooth:
            k.subdivide(o, sub)
        out.append(o)
    return out


def carabiner(color='alu', size=0.098, wide=0.058, wiregate=True):
    """Hangs from its top (0, 0, 0) down to z = -size; the gate looks to +x."""
    s, w = size, wide
    r = 0.0052
    # a D shape: the spine at the left, wider at the top
    P = [
        (-w * 0.44, 0, -s * 0.20),
        (-w * 0.40, 0, -s * 0.05),
        (-w * 0.22, 0, 0.0),
        (w * 0.18, 0, -s * 0.02),
        (w * 0.44, 0, -s * 0.10),
        (w * 0.52, 0, -s * 0.21),
        (w * 0.49, 0, -s * 0.30),
    ]
    Q = [
        (w * 0.40, 0, -s * 0.84),
        (w * 0.30, 0, -s * 0.95),
        (w * 0.05, 0, -s * 1.0),
        (-w * 0.24, 0, -s * 0.98),
        (-w * 0.40, 0, -s * 0.88),
        (-w * 0.43, 0, -s * 0.75),
        (-w * 0.44, 0, -s * 0.45),
        (-w * 0.44, 0, -s * 0.20),
    ]
    body = k.spline(Q + P[1:], 7)
    v, f = k.tube(
        body, np.interp(np.linspace(0, 1, len(body)), [0, 0.1, 0.5, 0.9, 1], [r * 0.8, r, r * 1.12, r, r * 0.8]), 12
    )
    v[:, 1] *= 1.25
    parts = [(v, f, color)]
    a, b = np.array(P[-1]), np.array(Q[0])
    if wiregate:
        for y in (-0.0028, 0.0028):
            g = k.spline([b + [0, y, 0], (a + b) / 2 + [0.001, y * 1.3, 0], a + [0, y, 0]], 8)
            parts.append((*k.tube(g, 0.0016, 8), 'wire'))
        g = k.spline([a + [0, -0.0028, 0], a + [0.0012, 0, 0.0035], a + [0, 0.0028, 0]], 6)
        parts.append((*k.tube(g, 0.0016, 8), 'wire'))
    else:
        parts.append((*k.tube(np.array([b, a]), r * 0.95, 12), color))
    return parts


def move(parts, at=(0, 0, 0), R=None):
    R = np.eye(3) if R is None else R
    return [(np.asarray(q[0]) @ R.T + np.asarray(at, float), *q[1:]) for q in parts]


def sling(length, color='w_red', wide=0.016, thick=0.0045):
    """The dogbone of a quickdraw: sewn webbing from z = 0 to z = -length, with a loop at each end."""
    L = length
    e = 0.009
    P = [
        (0, e * 0.75, -0.012),
        (0, 0, 0.0),
        (0, -e * 0.75, -0.012),
        (0, -0.0024, -0.03),
        (0, -0.0022, -L / 2),
        (0, -0.0024, -L + 0.03),
        (0, -e * 0.75, -L + 0.012),
        (0, 0, -L),
        (0, e * 0.75, -L + 0.012),
        (0, 0.0024, -L + 0.03),
        (0, 0.0022, -L / 2),
        (0, 0.0024, -0.03),
    ]
    v, f = k.band(k.spline(P, 5, True), (1, 0, 0), wide, thick, True)
    return [(v, f, color)]


def quickdraw(top='alu', low='blue', web='w_blue', length=0.13):
    """From the point where it hangs (0, 0, 0) straight down. The rope runs at z = rope_at(length)."""
    t = move(carabiner(top), (0, 0, 0.0045))
    s = move(sling(length, web), (-0.004, 0, -0.098 + 0.0115))
    b = move(carabiner(low), (0, 0, -0.098 - length + 0.023), k.turn(z=0))
    rubber = move([(*k.box(0.018, 0.013, 0.014), 'plastic', False)], (-0.004, 0, -0.098 - length + 0.028))
    return t + s + b + rubber


def rope_at(length=0.13):
    return -0.098 - length + 0.023 - 0.098 + 0.013


def bolt():
    """A hanger with its bolt: the rock is at y = 0, -y is the air, the eye for the carabiner at (0, -0.024, -0.030)."""
    v, f = k.turned(
        [
            (0, -0.0135),
            (0.0062, -0.0135),
            (0.0075, -0.012),
            (0.0075, -0.0045),
            (0.0125, -0.0040),
            (0.0125, -0.0028),
            (0, -0.0028),
        ],
        6,
    )
    v = v[:, [0, 2, 1]]
    parts = [(v, [q[::-1] for q in f], 'steel', False)]
    # the plate: flat on the rock, then bent outward, with an eye
    plate = [(-0.016, 0.018), (0.016, 0.018), (0.019, 0.004), (0.017, -0.014), (-0.017, -0.014), (-0.019, 0.004)]
    m = k.spline([(x, 0, z) for x, z in plate], 6, True)
    v = np.concatenate([m + [0, -0.0005, 0], m + [0, -0.0036, 0]])
    c = len(m)
    f = [tuple(range(c))[::-1], tuple(range(c, 2 * c))] + [(i, (i + 1) % c, c + (i + 1) % c, c + i) for i in range(c)]
    parts.append((v, f, 'steel', False))
    # the ear with the eye: a ring plate square to the rock
    ring = []
    for t in np.linspace(0, 2 * math.pi, 28, endpoint=False):
        ring.append((0, -0.024 + 0.0125 * math.cos(t), -0.026 + 0.0125 * math.sin(t)))
    parts.append((*k.tube(np.array(ring), 0.0036, 8, True), 'steel'))
    v, f = k.band(
        np.array([(0.004, -0.002, -0.008), (0.003, -0.010, -0.016), (0.0, -0.020, -0.018)]), (0, 0.5, 0.8), 0.02, 0.0032
    )
    parts.append((v, f, 'steel', False))
    return parts


def cam(color='red', web='w_red', size=0.075, stem=0.13):
    """A camming device: the lobes at (0, 0, 0) press on rock at x = -size/2 and +size/2; the stem hangs down along -z.
    Gives the parts and the place where the sling holds a carabiner."""
    parts = []
    r0 = size / 2

    # each lobe is a logarithmic spiral, 13.75 degrees
    def lobe(sg, y):
        t = np.linspace(-0.9, 1.35, 22)
        rad = r0 * 1.02 * np.exp(-t * math.tan(math.radians(13.75)) * 1.6)
        rim = np.stack([np.cos(t) * rad, np.sin(t) * rad], 1)
        P = np.concatenate([rim, [[-0.006, r0 * 0.42], [-0.009, 0.0], [-0.004, -r0 * 0.34]]])
        P[:, 0] *= sg
        n = len(P)
        w = 0.0065
        v = np.concatenate(
            [
                np.column_stack([P[:, 0], np.full(n, y - w / 2), P[:, 1]]),
                np.column_stack([P[:, 0], np.full(n, y + w / 2), P[:, 1]]),
            ]
        )
        o = 1 if sg > 0 else -1
        f = [tuple(range(n))[::-o], tuple(range(n, 2 * n))[::o]] + [
            (i, (i + 1) % n, n + (i + 1) % n, n + i)[::o] for i in range(n)
        ]
        return v, f

    q = size / 0.075
    ys = (-0.021, -0.0085, 0.0085, 0.021)
    for y, sg in zip(ys, (1, -1, 1, -1)):
        parts.append((*lobe(sg, y * q), color, False))
    parts.append((*k.tube(np.array([(0, -0.030, 0), (0, 0.030, 0)]) * q, 0.0042, 12), 'steel'))
    # the stem hangs straight down from the axle; trigger, wires, thumb loop, and sling
    end = -stem
    parts.append(
        (*k.tube(k.spline([(0, 0, 0), (0, 0, end * 0.3), (0, 0, end * 0.6), (0, 0, end)], 6), 0.0048, 12), 'wire')
    )
    tr = end * 0.62
    parts.append(
        (
            *k.tube(
                np.array(
                    [
                        (-0.036, 0, tr),
                        (-0.030, 0, tr - 0.002),
                        (0, 0, tr + 0.002),
                        (0.030, 0, tr - 0.002),
                        (0.036, 0, tr),
                    ]
                ),
                [0.004, 0.0062, 0.0080, 0.0062, 0.004],
                12,
            ),
            'plastic',
        )
    )
    for sg in (1, -1):
        for y in ys:
            parts.append(
                (
                    *k.tube(
                        k.spline(
                            [
                                (sg * 0.024, 0, tr),
                                (sg * 0.022, y * q * 0.7, tr * 0.6),
                                (sg * r0 * 0.62, y * q, -r0 * 0.42),
                            ],
                            6,
                        ),
                        0.0008,
                        6,
                    ),
                    'wire',
                )
            )
    lp = k.spline(
        [
            (0, 0, end + 0.012),
            (0.013, 0, end + 0.002),
            (0.017, 0, end - 0.016),
            (0, 0, end - 0.034),
            (-0.017, 0, end - 0.016),
            (-0.013, 0, end + 0.002),
        ],
        7,
        True,
    )
    parts.append((*k.tube(lp, 0.0036, 10, True), 'plastic'))
    low = end - 0.031
    L = 0.115  # the sewn sling
    P = [
        (0, 0.006, low - 0.012),
        (0, 0, low + 0.001),
        (0, -0.006, low - 0.012),
        (0, -0.0024, low - 0.04),
        (0, -0.006, low - L + 0.012),
        (0, 0, low - L),
        (0, 0.006, low - L + 0.012),
        (0, 0.0024, low - 0.04),
    ]
    parts.append((*k.band(k.spline(P, 5, True), (1, 0, 0), 0.014, 0.004, True), web))
    return parts, np.array([0, 0, low - L])


def nut(size=0.024, color='gold', wire=0.15):
    """A wedge on a loop of wire. The wedge stands at (0, 0, 0), the wire loop hangs down to z = -wire."""
    a, b, d = size / 2, size / 2 * 0.78, size * 0.36
    hh = size * 0.62
    v = np.array(
        [
            (-b, -d, -hh),
            (b, -d, -hh),
            (b, d, -hh),
            (-b, d, -hh),
            (-a, -d * 1.1, hh),
            (a, -d * 1.1, hh),
            (a, d * 1.1, hh),
            (-a, d * 1.1, hh),
        ]
    )
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    q = size * 0.24
    P = [
        (-q, 0, hh),
        (-q, 0, -hh),
        (-q * 0.7, 0, -wire * 0.4),
        (-q * 0.9, 0, -wire * 0.8),
        (0, 0, -wire),
        (q * 0.9, 0, -wire * 0.8),
        (q * 0.7, 0, -wire * 0.4),
        (q, 0, -hh),
        (q, 0, hh),
    ]
    return [
        (v, f, color, False),
        (*k.tube(k.spline(P, 6), 0.0013, 8), 'wire'),
        (*k.tube(np.array([(0, 0, -wire * 0.36), (0, 0, -wire * 0.52)]), 0.0042, 10), 'plastic'),
    ]


def piton(length=0.10):
    """A knifeblade: driven into the rock along +y, its eye outside at (0, -0.012, -0.012)."""
    v = np.array(
        [
            (-0.0025, 0, -0.012),
            (0.0025, 0, -0.012),
            (0.0025, 0, 0.010),
            (-0.0025, 0, 0.010),
            (-0.001, length, -0.004),
            (0.001, length, -0.004),
            (0.001, length, 0.003),
            (-0.001, length, 0.003),
        ]
    )
    f = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    t = np.linspace(0, 2 * math.pi, 24, endpoint=False)
    ring = np.stack([np.zeros(24), -0.012 + 0.012 * np.cos(t), -0.010 + 0.013 * np.sin(t)], 1)
    return [(v, f, 'dark', False), (*k.tube(ring, 0.0040, 8, True), 'dark')]


def ladder(steps=5, color='w_blue', step=0.32, wide=0.105, second='black', spread=1.0, weight=None, sway=0.0):
    """An etrier: a ladder of webbing. It hangs from (0, 0, 0). weight: the number of the step that holds a foot, and how
    far from the rock that foot is. Gives the parts and the places of the steps."""
    parts, at = [], []
    parts.append(
        (
            *k.band(
                k.spline(
                    [
                        (0, 0.004, -0.012),
                        (0, 0, 0.002),
                        (0, -0.004, -0.012),
                        (0, -0.0022, -0.05),
                        (0, -0.002, -0.10),
                        (0, 0.002, -0.10),
                        (0, 0.0022, -0.05),
                    ],
                    5,
                    True,
                ),
                (1, 0, 0),
                0.02,
                0.004,
                True,
            ),
            color,
        )
    )
    a = np.array([0, 0, -0.095])
    left, right = [a + [-0.004, 0, 0]], [a + [0.004, 0, 0]]
    for i in range(steps):
        z = -0.095 - step * (i + 1)
        hold = weight and i == weight[0]
        w = wide * (0.62 if hold else 0.42 + 0.10 * math.sin(i * 2.3 + 1)) * spread
        y = (
            weight[1] * (z / (-0.095 - step * (weight[0] + 1)))
            if weight and i <= weight[0]
            else (weight[1] if weight else 0) * 0.92
        ) + 0.0
        x = sway * math.sin(i * 1.7 + 0.6) * (0 if weight and i <= weight[0] else 1)
        c = np.array([x, y, z])
        left.append(c + [-w, 0, 0.05])
        left.append(c + [-w * 0.92, 0, 0.0])
        right.append(c + [w, 0, 0.05])
        right.append(c + [w * 0.92, 0, 0.0])
        sag = 0.012 if hold else 0.03
        # the step itself: a wide, stiff strap that hangs down a little
        s = k.spline(
            [
                c + [-w * 0.95, 0, 0.012],
                c + [-w * 0.55, 0, -sag * 0.75],
                c + [0, 0, -sag],
                c + [w * 0.55, 0, -sag * 0.75],
                c + [w * 0.95, 0, 0.012],
            ],
            6,
        )
        parts.append((*k.band(s, (0, 1, 0), 0.030 if hold else 0.026, 0.004), second))
        at.append(c + [0, 0, -sag + 0.002])
    for side in (left, right):
        parts.append((*k.band(k.spline(side, 4), (0.9, 0.5, 0), 0.021, 0.0035), color))
    return parts, at


def haulbag(color='p_red', h=0.82, r=0.19):
    P = [
        (0.0, 0.0),
        (r * 0.86, 0.0),
        (r * 0.98, 0.03),
        (r, 0.10),
        (r * 1.03, h * 0.35),
        (r * 0.99, h * 0.6),
        (r * 1.04, h * 0.85),
        (r * 1.0, h * 0.97),
        (r * 0.8, h * 1.0),
        (0, h * 0.98),
    ]
    s = k.spline([(a, 0, b) for a, b in P], 5)
    v, f = k.turned([(max(0, a), b) for a, _, b in s], 40)
    n = np.linalg.norm(v[:, :2], axis=1) > 1e-6
    ang = np.arctan2(v[:, 1], v[:, 0])
    bump = 0.010 * k.fbm(ang * 1.7 + 3, v[:, 2] * 5, 3, 4) + 0.004 * k.fbm(ang * 5, v[:, 2] * 16, 8, 3)
    v[:, :2] *= (1 + bump / r * n)[:, None]
    parts = [(v - [0, 0, h], f, color)]
    for sg in (1, -1):
        L = k.spline(
            [(sg * r * 1.02, 0, -h * 0.10), (sg * r * 0.95, 0, 0.03), (sg * r * 0.45, 0, 0.21), (0, 0, 0.32)], 7
        )
        parts.append((*k.band(L, (0, 1, 0), 0.045, 0.004), 'black'))
        L = k.spline(
            [(sg * r * 1.035, 0.01, -h * 0.92), (sg * r * 1.06, 0.01, -h * 0.5), (sg * r * 1.035, 0.01, -h * 0.08)], 8
        )
        parts.append((*k.band(L, (0, 1, 0), 0.045, 0.006), 'black'))
    a = np.arange(40) / 40 * 2 * math.pi
    for z in (-h * 0.30, -h * 0.70):
        parts.append(
            (
                *k.band(
                    np.stack([np.cos(a) * r * 1.085, np.sin(a) * r * 1.085, np.full(40, z)], 1),
                    (0, 0, 1),
                    0.03,
                    0.006,
                    True,
                ),
                'black',
            )
        )
    return parts


def pad(w=1.0, d=1.32, h=0.115, top='#2a5a7c', side='#20242a', fold=True, dent=None, seed=1):
    """A crash pad: foam in tough cloth, with a fold across the middle. dent: x, y, depth, width."""
    n, m = 72, 90
    parts = []
    xs, ys = np.linspace(-1, 1, n), np.linspace(-1, 1, m)
    X, Y = np.meshgrid(xs, ys)
    e = np.clip((1 - np.abs(X)) * w / 2 / 0.03, 0, 1)
    g = np.clip((1 - np.abs(Y)) * d / 2 / 0.03, 0, 1)
    round_ = np.sqrt(np.clip(1 - (1 - np.minimum(e, g)) ** 2, 0, 1))
    Z = h * (0.55 + 0.45 * round_) + 0.006 * k.fbm(X * 3, Y * 3, seed, 4)
    if fold:
        Z -= 0.05 * np.exp(-((Y * d / 2 / 0.022) ** 2))
    if dent:
        q = ((X * w / 2 - dent[0]) ** 2 + (Y * d / 2 - dent[1]) ** 2) / dent[3] ** 2
        Z -= dent[2] * np.exp(-q)
    v = np.stack([X * w / 2, Y * d / 2, Z], -1).reshape(-1, 3)
    i = np.arange(n * m).reshape(m, n)
    f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    rim = np.concatenate([i[0, :], i[1:, -1], i[-1, -2::-1], i[-2:0:-1, 0]])
    low = v[rim] * [0.985, 0.985, 0]
    c = len(rim)
    vs = np.concatenate([v[rim], low])
    fs = [(a, (a + 1) % c, c + (a + 1) % c, c + a)[::-1] for a in range(c)]
    key = f'pad{seed}'
    MAT[key] = k.cloth(key, k.hexcol(top), 800, fold=0.02)
    MAT[key + 's'] = k.cloth(key + 's', k.hexcol(side), 800)
    parts += [(v, f, key), (vs, fs, key + 's')]
    for x in (-0.28, 0.28):
        L = np.array([(x * w, y * d / 2 * 1.004, 0) for y in np.linspace(-1, 1, 60)])
        L[:, 2] = np.interp(np.linspace(-1, 1, 60), ys, Z[:, int((x * 2 + 1) / 2 * (n - 1))]) + 0.003
        parts.append((*k.band(L, (1, 0, 0), 0.04, 0.004), 'black'))
    return parts


def chalkbag(color='w_gold'):
    """Hangs from (0, 0, 0)."""
    v, f = k.turned(
        [
            (0, -0.135),
            (0.036, -0.135),
            (0.047, -0.12),
            (0.05, -0.06),
            (0.052, -0.004),
            (0.054, 0.004),
            (0.047, 0.006),
            (0.043, -0.01),
            (0.040, -0.03),
            (0, -0.032),
        ],
        28,
    )
    v[:, 1] *= 0.86
    a = np.arange(28) / 28 * 2 * math.pi
    ring = np.stack([np.cos(a) * 0.051, np.sin(a) * 0.044, np.full(28, 0.002)], 1)
    return [(v, f, color), (*k.tube(ring, 0.0055, 8, True), 'w_white')]


def rock_rope(points, color=(0.85, 0.28, 0.06), second=(0.95, 0.85, 0.6), r=0.0049, name='rope', n=10):
    """The rope along a line of points, with its woven pattern."""
    key = 'rope_' + name
    if key not in MAT or MAT[key].name not in __import__('bpy').data.materials:
        q = k.Nodes(key)
        u = q.n('Attribute', attribute_name='uvr').outputs['Vector']
        x = q.n('SeparateXYZ')
        q.put(u, x.inputs[0])
        a = q.math(
            'FRACT', q.math('ADD', q.math('MULTIPLY', x.outputs[0], 42.0), q.math('MULTIPLY', x.outputs[1], 1.0))
        )
        b = q.math(
            'FRACT', q.math('SUBTRACT', q.math('MULTIPLY', x.outputs[0], 42.0), q.math('MULTIPLY', x.outputs[1], 1.0))
        )
        s = q.math('MULTIPLY', q.ramp(a, 0.30, 0.36), q.ramp(a, 0.56, 0.50))
        s2 = q.math('MULTIPLY', q.ramp(b, 0.62, 0.68), q.ramp(b, 0.86, 0.80))
        c = q.mix(s, color, second)
        c = q.mix(s2, c, tuple(v * 0.45 for v in color))
        w = q.math(
            'ABSOLUTE',
            q.math(
                'SINE', q.math('MULTIPLY', q.math('ADD', q.math('MULTIPLY', x.outputs[0], 300.0), x.outputs[1]), 6.283)
            ),
        )
        MAT[key] = q.done(c, 0.75, q.bump(w, 0.4, 0.001), Sheen_Weight=0.3)
    P = np.asarray(points, float)
    v, f = k.tube(P, r, n)
    o = k.mesh(name, v, f, MAT[key])
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    uv = np.stack([np.repeat(s, n), np.tile(np.abs(np.arange(n) / n * 2 - 1), len(P)), np.zeros(len(P) * n)], 1).astype(
        'f4'
    )
    o.data.attributes.new('uvr', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', uv.ravel())
    return o


def resample(P, step=0.02):
    P = np.asarray(P, float)
    s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    t = np.linspace(0, s[-1], max(2, int(s[-1] / step)))
    return np.stack([np.interp(t, s, P[:, i]) for i in range(3)], 1)


def hang(a, b, extra=0.05, n=24):
    """A slack line between two points, hanging down: extra is how much longer than the straight way."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    t = np.linspace(0, 1, n)[:, None]
    L = np.linalg.norm(b - a)
    sag = math.sqrt(max(0, 3 / 8 * extra * L)) if extra * L > 0 else 0
    return a + (b - a) * t - np.array([0, 0, 1]) * sag * 4 * t * (1 - t)
