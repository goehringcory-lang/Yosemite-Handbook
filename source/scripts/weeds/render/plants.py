"""The weeds that were removed in the summer of 1998, each plant alone and at its true size, for the field of flowers.

    python plants.py <folder for the pictures> [name of a plant, or all] [samples] [width]

One unit is one centimeter, z points up, and the camera looks along +y. Every plant grows from a list of random numbers, so
another seed gives another plant of the same kind. Heights: the Jepson eFlora and the weed pages of UC IPM and Cal-IPC.
"""

import json
import sys
from pathlib import Path

import bpy
import numpy as np

import stage
from shapes import GOLDEN, frames, spindle, tube, unit

UP = np.array([0, 0, 1.0])
# color, second color, how much light comes through
COLORS = {
    "stem": ((0.17, 0.26, 0.07), (0.25, 0.30, 0.10), 0.0),
    "leaf": ((0.10, 0.25, 0.045), (0.16, 0.33, 0.06), 0.42),
    "gray": ((0.30, 0.38, 0.24), (0.38, 0.46, 0.32), 0.35),
    "wool": ((0.42, 0.50, 0.34), (0.50, 0.57, 0.42), 0.35),
    "bright": ((0.22, 0.42, 0.05), (0.32, 0.50, 0.08), 0.42),
    "spine": ((0.70, 0.60, 0.28), None, 0.2),
    "straw": ((0.88, 0.66, 0.16), None, 0.25),
    "purple": ((0.66, 0.05, 0.42), (0.78, 0.14, 0.56), 0.4),
    "pink": ((0.86, 0.16, 0.50), (0.90, 0.32, 0.62), 0.45),
    "magenta": ((0.80, 0.015, 0.24), (0.90, 0.05, 0.34), 0.4),
    "bell": ((0.80, 0.16, 0.46), (0.88, 0.36, 0.62), 0.4),
    "yellow": ((0.98, 0.70, 0.02), (1.0, 0.80, 0.08), 0.35),
    "pale": ((0.96, 0.84, 0.28), (1.0, 0.90, 0.45), 0.4),
    "white": ((0.90, 0.90, 0.84), (0.97, 0.97, 0.93), 0.35),
    "blush": ((0.92, 0.72, 0.78), (0.97, 0.88, 0.90), 0.45),
    "lilac": ((0.55, 0.36, 0.72), (0.66, 0.48, 0.80), 0.4),
    "plume": ((0.74, 0.52, 0.58), (0.86, 0.72, 0.70), 0.45),
    "rust": ((0.42, 0.10, 0.035), (0.56, 0.20, 0.06), 0.25),
    "seedgreen": ((0.36, 0.48, 0.10), (0.48, 0.56, 0.16), 0.35),
    "mealy": ((0.38, 0.50, 0.26), (0.50, 0.60, 0.38), 0.35),
    "bur": ((0.42, 0.40, 0.14), (0.50, 0.36, 0.14), 0.1),
    "dark": ((0.07, 0.03, 0.015), (0.15, 0.07, 0.03), 0.0),
    "berry": ((0.03, 0.01, 0.03), (0.30, 0.02, 0.04), 0.0),
    "silk": ((0.90, 0.88, 0.80), None, 0.5),
}
T = (1 + 5**0.5) / 2
BALL = unit(
    np.array(
        [
            (-1, T, 0),
            (1, T, 0),
            (-1, -T, 0),
            (1, -T, 0),
            (0, -1, T),
            (0, 1, T),
            (0, -1, -T),
            (0, 1, -T),
            (T, 0, -1),
            (T, 0, 1),
            (-T, 0, -1),
            (-T, 0, 1),
        ]
    )
)
FACE = np.array(
    [
        (0, 11, 5),
        (0, 5, 1),
        (0, 1, 7),
        (0, 7, 10),
        (0, 10, 11),
        (1, 5, 9),
        (5, 11, 4),
        (11, 10, 2),
        (10, 7, 6),
        (7, 1, 8),
        (3, 9, 4),
        (3, 4, 2),
        (3, 2, 6),
        (3, 6, 8),
        (3, 8, 9),
        (4, 9, 5),
        (2, 4, 11),
        (6, 2, 10),
        (8, 6, 7),
        (9, 8, 1),
    ]
)
FACE = np.c_[FACE, FACE[:, 2]]


def around(turn, rise=0.0):
    """A direction: turn around the plant, rise above the ground, both in radians."""
    return np.array([np.cos(turn) * np.cos(rise), np.sin(turn) * np.cos(rise), np.sin(rise)])


def across(axis):
    a = np.cross(axis, UP if abs(axis[2]) < 0.9 else [1.0, 0, 0])
    a = unit(a)
    return a, np.cross(axis, a)


class Plant:
    def __init__(self, seed):
        self.r = np.random.default_rng(seed)
        self.solid, self.fine = {}, {}

    def u(self, a, b, n=None):
        return self.r.uniform(a, b, n)

    def add(self, mat, p, f):
        self.solid.setdefault(mat, []).append((p, f))

    def hairs(self, mat, lines, root, tip):
        self.fine.setdefault((mat, root, tip), []).extend(lines)

    # ---------- parts
    def stem(self, at, way, length, thick, thin=None, mat="stem", up=0.25, wobble=0.03, n=12):
        """A stem that bends toward the light. Gives its line."""
        way, line = unit(way), [np.asarray(at, float)]
        for i in range(n - 1):
            way = unit(way + UP * up / n + self.r.normal(0, wobble, 3))
            line.append(line[-1] + way * length / (n - 1))
        line = np.array(line)
        self.add(mat, *tube(line, np.linspace(thick, thin if thin is not None else thick * 0.45, n), 6))
        return line

    def leaf(
        self, at, way, length, width, mat="leaf", droop=0.5, lobes=0, deep=0.0, fold=0.3, peak=0.45, wave=0.0, n=None
    ):
        """way: where the leaf points at its foot. lobes, deep: how many cuts, and how deep they reach."""
        n = n or (9 if not lobes else lobes * 6 + 3)
        t = np.linspace(0, 1, n)
        way = unit(way)
        side = unit(np.cross(way, UP) + 1e-6)
        line = np.asarray(at) + way * (length * t)[:, None] - UP * (droop * length * t**2)[:, None]
        a, b = peak * 1.6, (1 - peak) * 1.6
        half = t**a * (1 - t) ** b
        half = half / half.max() * width / 2 + 0.02 * width
        if lobes:
            half = half * (1 - deep * (0.5 + 0.5 * np.cos(2 * np.pi * lobes * t)))
        s = np.array([-1, -0.5, 0, 0.5, 1])
        normal = unit(np.cross(side, np.gradient(line, axis=0)))
        ripple = wave * width * np.sin(t * 26 + self.u(0, 6))
        p = (
            line[:, None]
            + side * (half[:, None] * s)[..., None]
            + normal[:, None]
            * ((fold * np.abs(s) * half[:, None]) + ripple[:, None] * np.abs(s) ** 2 * np.sign(s))[..., None]
        )
        i, j = np.meshgrid(np.arange(n - 1), np.arange(4), indexing="ij")
        f = np.stack([i * 5 + j, i * 5 + j + 1, (i + 1) * 5 + j + 1, (i + 1) * 5 + j], -1).reshape(-1, 4)
        self.add(mat, p.reshape(-1, 3), f)
        return p[:, [0, 4]], line

    def balls(self, mat, at, size, long=1.0, axis=None):
        """Many small round bodies, longer along axis."""
        at = np.atleast_2d(at)
        k = len(at)
        size = np.broadcast_to(size, k)
        p = BALL[None] * size[:, None, None]
        if axis is not None:
            axis = np.broadcast_to(unit(np.asarray(axis, float)), (k, 3))
            along = (p * axis[:, None]).sum(-1, keepdims=True) * axis[:, None]
            p = p + along * (long - 1)
        f = (FACE[None] + 12 * np.arange(k)[:, None, None]).reshape(-1, 4)
        self.add(mat, (p + at[:, None]).reshape(-1, 3), f)

    def petals(
        self, mat, at, axis, count, length, width, lean=0.15, start=0.0, turn=None, peak=0.62, curl=0.0, notch=0.0
    ):
        """A ring of petals around axis. lean: how far they rise out of the plane, in radians. curl: how far the tips bend back"""
        axis = unit(np.asarray(axis, float))
        a, b = across(axis)
        turn = self.u(0, 6.3) if turn is None else turn
        t = np.linspace(0, 1, 6)
        half = t ** (peak * 1.5) * (1 - t * 0.985) ** ((1 - peak) * 1.5)
        half = half / half.max() * width / 2 + width * 0.06
        s = np.array([-1.0, 0, 1])
        for i in range(count):
            w = turn + 2 * np.pi * i / count + self.u(-0.06, 0.06)
            out, side = np.cos(w) * a + np.sin(w) * b, -np.sin(w) * a + np.cos(w) * b
            l = length * self.u(0.92, 1.06)
            rise = lean + self.u(-0.07, 0.07)
            line = (
                np.asarray(at)
                + out * start
                + (out * np.cos(rise) + axis * np.sin(rise)) * (l * t)[:, None]
                - axis * (curl * l * t**2)[:, None]
            )
            cut = np.zeros((6, 3))
            cut[-1, 1] = -notch * l
            p = (
                line[:, None]
                + side * (half[:, None] * s)[..., None]
                + out * cut[..., None]
                + axis * (0.18 * half[:, None] * np.abs(s))[..., None]
            )
            j, k = np.meshgrid(np.arange(5), np.arange(2), indexing="ij")
            f = np.stack([j * 3 + k, j * 3 + k + 1, (j + 1) * 3 + k + 1, (j + 1) * 3 + k], -1).reshape(-1, 4)
            self.add(mat, p.reshape(-1, 3), f)

    def brush(self, mat, at, axis, count, length, wide, thick, flat=0.0):
        """A tuft of florets that spreads around axis."""
        axis = unit(np.asarray(axis, float))
        a, b = across(axis)
        lines = []
        for i in range(count):
            q = np.sqrt((i + 0.5) / count)
            w, lean = i * GOLDEN, q * wide
            out = np.cos(w) * a + np.sin(w) * b
            d = out * np.sin(lean) + axis * np.cos(lean)
            l = length * self.u(0.86, 1.08) * (1 - flat * q * q)
            foot = np.asarray(at) + out * q * length * 0.12
            t = np.linspace(0, 1, 4)[:, None]
            lines.append(foot + d * l * t + self.r.normal(0, 0.05, 3) * l * t**2)
        self.hairs(mat, lines, thick, thick * 0.8)

    def cup(self, mat, at, axis, length, width, power=(0.5, 0.35)):
        """The green urn below a flower. Gives its top."""
        axis = unit(np.asarray(axis, float))
        a, b = across(axis)
        p, f = spindle(length, width, 0, power, n=10, sides=12)
        self.add(mat, p @ np.array([a, axis, b]) + at, f)
        return np.asarray(at) + axis * length * 0.94

    def thorns(self, mat, at, axis, count, length, radius, thick, low=0.0, lean=0.9):
        """Spines around an urn."""
        axis = unit(np.asarray(axis, float))
        a, b = across(axis)
        lines = []
        for i in range(count):
            w, h = i * GOLDEN, (i + 0.5) / count
            out = np.cos(w) * a + np.sin(w) * b
            foot = np.asarray(at) + axis * (low + h * radius * 1.7) + out * radius * np.sin(np.pi * (0.2 + 0.7 * h))
            d = unit(out * np.sin(lean) + axis * np.cos(lean) * (0.3 + h))
            lines.append(foot + d * np.linspace(0, length * self.u(0.8, 1.1), 3)[:, None])
        self.hairs(mat, lines, thick, thick * 0.3)

    def head(self, mat, at, axis, rays, length, width, layers=3, cup=None):
        """A flower like that of a dandelion."""
        top = self.cup(cup or "stem", at, axis, length * 0.75, length * 0.62)
        for k in range(layers):
            self.petals(mat, top, axis, rays, length * (1 - 0.22 * k), width, 0.18 + 0.42 * k, 0.05 * length, peak=0.7)

    def clover(self, at, way, size, mat="leaf"):
        for w in (-1.1, 0, 1.1):
            c, s = np.cos(w), np.sin(w)
            d = np.array([way[0] * c - way[1] * s, way[0] * s + way[1] * c, way[2]])
            self.leaf(at, d, size, size * 0.72, mat, 0.15, peak=0.62, n=6)

    def tips(self, line, count, reach, low=0.0):
        """Places along a line: points, directions of the line there, and how far along they are."""
        t = np.linspace(low, 1, count)
        i = t * (len(line) - 1)
        k = np.minimum(i.astype(int), len(line) - 2)
        d = unit(np.diff(line, axis=0))
        return line[k] + (line[k + 1] - line[k]) * (i - k)[:, None], d[k], t

    def fuzz(self, mat, line, count, reach, size, low=0.0, taper=0.6, stalk=None):
        """Small flowers or seeds all around a line."""
        p, _, t = self.tips(line, count, reach, low)
        w = np.arange(count) * GOLDEN + self.u(0, 6)
        far = reach * (1 - taper * (t - low) / (1 - low + 1e-6)) * self.u(0.35, 1.1, count)
        out = np.c_[np.cos(w), np.sin(w), self.u(-0.3, 0.6, count)] * far[:, None]
        self.balls(mat, p + out, size * self.u(0.75, 1.2, count))
        if stalk:
            self.hairs(stalk, [np.array([a, a + b]) for a, b in zip(p, out)], 0.035, 0.03)

    def build(self, mats):
        from shapes import join

        low = [np.concatenate([p for p, _ in q]) for q in self.solid.values()] + [
            np.concatenate(q) for q in self.fine.values()
        ]
        every = np.concatenate(low)
        for mat, parts in self.solid.items():
            stage.mesh(mat, *join(parts), mats[mat])
        for (mat, root, tip), lines in self.fine.items():
            stage.hairs(f"{mat} {root}", lines, root, tip, mats[mat])
        return np.quantile(np.abs(every[:, 0]), 0.985), every[:, 2].max()


# ---------- the weeds
def bullthistle(q):
    main = q.stem((0, 0, 0), around(q.u(0, 6), 1.5), q.u(84, 96), 0.75, 0.42)
    ends = [(main[-1], unit(main[-1] - main[-2]))]
    for i, k in enumerate((5, 6, 7, 8, 9, 10)):
        b = q.stem(main[k], around(i * 2.4 + q.u(0, 1), 0.55), q.u(16, 30) * (1.25 - 0.06 * k), 0.38, 0.26, up=0.9, n=9)
        ends.append((b[-1], unit(b[-1] - b[-2])))
        q.leaf(b[4], around(i * 2.4 + 1, 0.5), 8, 2.6, "leaf", 0.4, 3, 0.7)
    for i in range(24):
        at, d, t = q.tips(main, 24, 0, 0.02)
        size = 27 * (1 - 0.68 * t[i])
        edge, _ = q.leaf(
            at[i], around(i * GOLDEN, 0.25 + 0.5 * t[i]), size, size * 0.40, "leaf", 0.5, 5, 0.74, wave=0.05
        )
        tips = edge.reshape(-1, 3)[4::6]
        q.hairs("spine", [np.array([p, p + unit(p - at[i]) * 1.1 + [0, 0, 0.2]]) for p in tips], 0.045, 0.01)
    p, d, t = q.tips(main, 90, 0, 0.05)
    q.hairs("spine", [np.array([a, a + around(i * GOLDEN, 0.3) * 1.5]) for i, a in enumerate(p)], 0.05, 0.012)
    for i, (at, d) in enumerate(ends):
        s = q.u(0.86, 1.1)
        top = q.cup("stem", at, d, 3.6 * s, 3.3 * s, (0.42, 0.5))
        q.thorns("spine", at, d, 64, 1.5, 1.55 * s, 0.05, 0.2)
        q.brush("purple", top - d * 0.5, d, 230, 3.1 * s, 0.98, 0.062)


def goosefoot(q, tall=44, leafy=0.0):
    for i in range(19):
        w = i * GOLDEN + q.u(0, 0.5)
        k = i / 19
        rise = 1.45 - 0.75 * k
        line = q.stem(
            (0, 0, 0.5 + 5 * k),
            around(w, rise),
            tall * (1 - 0.42 * k) * q.u(0.86, 1.04),
            0.22,
            0.08,
            "stem",
            0.55,
            0.04,
            14,
        )
        q.fuzz("seedgreen", line, 210, 1.5 if not leafy else 0.9, 0.20, 0.22, 0.45)
        for j in range(7 if not leafy else 12):
            p, d, t = q.tips(line, 13, 0, 0.12)
            q.leaf(
                p[j],
                around(j * 2.4 + w, 0.4),
                (3.4 if not leafy else 2.8) * (1 - 0.5 * t[j]),
                1.5,
                "bright",
                0.3,
                3,
                0.55,
            )


def knapweed(q):
    tops = []
    for i in range(6):
        w = i * 2 * np.pi / 6 + q.u(0, 0.6)
        main = q.stem((0, 0, 0), around(w, 1.32), q.u(38, 50), 0.26, 0.17, "gray", 0.2)
        for j, k in enumerate((5, 7, 9, 10, 11)):
            b = q.stem(main[k], around(w + j * 2.2, 0.75), q.u(13, 25), 0.13, 0.09, "gray", 0.6, 0.05, 8)
            tops.append((b[-1], unit(b[-1] - b[-2])))
            c = q.stem(b[4], around(w + j * 2.2 + 1.6, 0.7), q.u(6, 11), 0.1, 0.08, "gray", 0.6, 0.05, 6)
            tops.append((c[-1], unit(c[-1] - c[-2])))
            q.leaf(b[2], around(w + j * 2.2, 0.6), 4.5, 0.6, "gray", 0.2)
        for j in range(8):
            p, d, t = q.tips(main, 8, 0, 0.03)
            size = 12 * (1 - 0.6 * t[j])
            q.leaf(p[j], around(j * GOLDEN + w, 0.45), size, size * 0.42, "gray", 0.35, 5, 0.86)
    for i, (at, d) in enumerate(tops):
        top = q.cup("stem", at, d, 1.35, 1.0, (0.45, 0.4))
        q.balls("dark", at + d * 0.75 + 0.42 * np.array([around(k * 1.05, 0) for k in range(6)]), 0.1)
        if i % 7 == 6:
            continue
        q.brush("pink", top - d * 0.2, d, 64, 1.55, 1.25, 0.062)


def lambsquarters(q):
    main = q.stem((0, 0, 0), UP, 92, 0.6, 0.18, n=16)
    p, d, t = q.tips(main, 22, 0, 0.12)
    for i in range(22):
        w = i * GOLDEN
        b = q.stem(p[i], around(w, 0.75), (30 if i < 9 else 24) * (1 - 0.62 * t[i]), 0.22, 0.08, "stem", 0.8, 0.04, 9)
        q.fuzz("mealy", b, 130, 1.25, 0.25, 0.42, 0.4)
        for j in (1, 3, 5, 6):
            q.leaf(
                b[j],
                around(w + j * 1.9, 0.3),
                5.6 * (1 - 0.4 * t[i]),
                3.1,
                "gray" if j > 4 else "leaf",
                0.35,
                0,
                0,
                peak=0.36,
            )
    q.fuzz("mealy", main, 420, 1.7, 0.27, 0.72, 0.6)


def starthistle(q):
    tops = []
    for i in range(5):
        w = i * 2 * np.pi / 5 + q.u(0, 0.5)
        main = q.stem((0, 0, 0), around(w, 1.25), q.u(34, 44), 0.27, 0.17, "gray", 0.25)
        tops.append((main[-1], unit(main[-1] - main[-2])))
        for j, k in enumerate((4, 6, 8, 10)):
            b = q.stem(main[k], around(w + j * 2.3, 0.7), q.u(12, 22), 0.15, 0.11, "gray", 0.5, 0.05, 8)
            tops.append((b[-1], unit(b[-1] - b[-2])))
            q.leaf(b[3], around(w + j, 0.9), 2.6, 0.45, "gray", 0.1)
        for j in range(7):
            p, d, t = q.tips(main, 7, 0, 0.04)
            size = 9 * (1 - 0.7 * t[j])
            q.leaf(p[j], around(j * GOLDEN + w, 0.5), size, size * 0.34, "gray", 0.3, 4, 0.8)
    for at, d in tops:
        top = q.cup("bright", at, d, 1.5, 1.35, (0.45, 0.45))
        a, b = across(d)
        lines = []
        for k in range(15):
            out = np.cos(k * GOLDEN) * a + np.sin(k * GOLDEN) * b
            foot = at + d * (0.45 + 0.05 * k) + out * 0.6
            lines.append(foot + unit(out + d * q.u(-0.1, 0.55)) * np.linspace(0, q.u(1.7, 2.7), 3)[:, None])
        q.hairs("straw", lines, 0.075, 0.018)
        q.brush("yellow", top - d * 0.25, d, 74, 1.55, 0.92, 0.075)


def mullein(q):
    for i in range(15):
        size = q.u(26, 36)
        q.leaf(
            (0, 0, 0.6),
            around(i * GOLDEN, 0.3 + 0.045 * i),
            size,
            size * 0.36,
            "wool",
            0.42,
            fold=0.22,
            wave=0.03,
            peak=0.55,
        )
    main = q.stem((0, 0, 0), UP, 158, 1.5, 0.8, "wool", n=18, wobble=0.012)
    p, d, t = q.tips(main, 26, 0, 0.03)
    for i in range(18):
        size = 25 * (1 - 0.95 * t[i])
        q.leaf(p[i], around(i * GOLDEN + 1, 0.55), size, size * 0.32, "wool", 0.35, fold=0.3)
    q.fuzz("wool", main, 900, 2.1, 0.62, 0.56, 0.5)
    p, d, t = q.tips(main, 74, 0, 0.57)
    for i in range(74):
        if q.r.random() < 0.22 + 0.9 * max(0, t[i] - 0.86) * 4:
            continue
        out = around(i * GOLDEN, 0.12)
        at = p[i] + out * 2.5
        q.petals("yellow", at, out, 5, 1.75, 1.6, 0.25, 0.05, peak=0.72)
        q.balls("straw", at + out * 0.25, 0.2)


def lettuce(q):
    main = q.stem((0, 0, 0), UP, 92, 0.55, 0.22, "stem", n=16, wobble=0.015)
    p, d, t = q.tips(main, 17, 0, 0.03)
    for i in range(17):
        size = 17 * (1 - 0.6 * t[i])
        q.leaf(p[i], around(i * GOLDEN, 0.85), size, size * 0.42, "leaf", 0.35, 3, 0.6, fold=0.5)
    p, d, t = q.tips(main, 15, 0, 0.62)
    for i in range(15):
        b = q.stem(
            p[i], around(i * GOLDEN, 0.75), 34 * (1.12 - 0.75 * (t[i] - 0.62) / 0.38), 0.12, 0.06, "stem", 0.5, 0.05, 10
        )
        for j in range(3, 10):
            for side in (-1, 1):
                e = q.stem(b[j], around(i * GOLDEN + side * 1.1, 0.8), q.u(2, 4.5), 0.05, 0.04, "stem", 0.4, 0.05, 4)
                x = unit(e[-1] - e[-2])
                top = q.cup("stem", e[-1], x, 0.95, 0.42)
                if q.r.random() < 0.72:
                    q.petals("pale", top, x, 9, 0.85, 0.32, 0.35, 0.02)


def pepperweed(q):
    lines = []
    main = q.stem((0, 0, 0), UP, 30, 0.24, 0.14, n=12)
    lines.append((q.stem(main[-1], UP, 13, 0.1, 0.06, n=10), 1))
    for i in range(15):
        k = 3 + i % 9
        w = i * GOLDEN
        lines.append(
            (q.stem(main[k], around(w, 0.8), q.u(13, 21) * (1.1 - 0.05 * k), 0.1, 0.05, "stem", 0.7, 0.04, 11), 0)
        )
        q.leaf(main[k], around(w + 1, 0.4), 4.2, 0.75, "leaf", 0.3)
    for line, _ in lines:
        n = 64
        p, d, t = q.tips(line, n, 0, 0.18)
        w = np.arange(n) * GOLDEN
        out = np.c_[np.cos(w), np.sin(w), np.full(n, 0.25)] * (0.85 * (1 - 0.35 * t))[:, None]
        q.hairs("stem", [np.array([a, a + b]) for a, b in zip(p, out)], 0.025, 0.02)
        q.balls("seedgreen", (p + out)[:50], 0.16, 0.5, (0, 0, 1))
        q.balls("white", line[-1] + q.r.normal(0, 0.34, (34, 3)) * [1, 1, 0.6] + [0, 0, 0.1], 0.14)


def salsify(q):
    for i in range(16):
        q.leaf((0, 0, 0), around(i * GOLDEN, 0.95), q.u(24, 36), 1.0, "gray", 0.55, fold=0.7, peak=0.3)
    for i, kind in enumerate(("flower", "ball", "flower", "bud")):
        main = q.stem((0, 0, 0), around(i * 1.75 + 0.5, 1.30), (56, 62, 46, 50)[i], 0.32, 0.36, "gray", 0.3)
        for k in (2, 4, 6):
            q.leaf(main[k], around(i * 1.75 + k, 0.9), 17 - k, 0.9, "gray", 0.35, fold=0.7, peak=0.3)
        d, at = unit(main[-1] - main[-2]), main[-1]
        if kind == "ball":
            c = at + d * 1.0
            n = 130
            y = 1 - 1.72 * (np.arange(n) + 0.5) / n
            w = np.arange(n) * GOLDEN
            a, b = across(d)
            s = np.sqrt(1 - y * y)
            out = s[:, None] * (np.cos(w)[:, None] * a + np.sin(w)[:, None] * b) + y[:, None] * d
            q.hairs("silk", [np.array([c + o * 0.5, c + o * 3.4]) for o in out], 0.03, 0.02)
            rays = []
            for o in out:
                e, g = across(o)
                for k in range(13):
                    v = np.cos(k * 2 * np.pi / 13) * e + np.sin(k * 2 * np.pi / 13) * g
                    rays.append(np.array([c + o * 3.4, c + o * 4.0 + v * 0.75, c + o * 4.25 + v * 1.45]))
            q.hairs("silk", rays, 0.022, 0.012)
            q.balls("spine", c, 0.5)
            continue
        top = q.cup("gray", at, d, 2.6, 1.5, (0.5, 0.3))
        q.petals(
            "gray",
            at + d * 1.6,
            d,
            9,
            4.0 if kind == "flower" else 3.4,
            0.7,
            0.55 if kind == "flower" else 1.3,
            0.3,
            peak=0.3,
        )
        if kind == "flower":
            for k in range(4):
                q.petals("yellow", top - d * 0.4, d, 15 - 2 * k, 2.9 - 0.55 * k, 0.55, 0.42 + 0.22 * k, 0.1, peak=0.75)


def cocklebur(q):
    main = q.stem((0, 0, 0), UP, 66, 0.75, 0.3, "stem", n=14)
    ends = [main]
    for i, k in enumerate((3, 5, 6, 8)):
        ends.append(q.stem(main[k], around(i * GOLDEN, 0.7), 30 - 2 * k, 0.42, 0.22, "stem", 0.6, 0.04, 9))
    for i, line in enumerate(ends):
        p, d, t = q.tips(line, 9 if i == 0 else 6, 0, 0.25)
        for j in range(len(p)):
            w = j * GOLDEN + i
            s = q.stem(p[j], around(w, 0.6), 6, 0.14, 0.1, "stem", -0.2, 0.03, 5)
            q.leaf(
                s[-1],
                around(w, 0.12),
                12 * (1 - 0.3 * t[j]),
                11 * (1 - 0.3 * t[j]),
                "leaf",
                0.35,
                3,
                0.22,
                peak=0.30,
                wave=0.04,
            )
            if t[j] < 0.42:
                continue
            for k in range(4):
                axis = around(w + k * 1.7 + 0.6, 0.5)
                at = p[j] + axis * 0.7
                q.cup("bur", at, axis, 2.5, 1.35, (0.45, 0.45))
                q.thorns("bur", at, axis, 46, 0.62, 0.62, 0.05, 0.25, 1.1)


def velvetgrass(q):
    for i in range(46):
        q.leaf(
            (q.u(-2.5, 2.5), q.u(-2.5, 2.5), 0),
            around(q.u(0, 6.3), q.u(0.9, 1.35)),
            q.u(17, 32),
            0.95,
            "gray",
            q.u(0.3, 0.8),
            fold=0.3,
            peak=0.35,
        )
    for i in range(13):
        w = i * GOLDEN
        main = q.stem(
            (np.cos(w) * 1.6, np.sin(w) * 1.6, 0), around(w, 1.36), q.u(56, 72), 0.16, 0.07, "gray", 0.05, 0.02, 16
        )
        q.leaf(main[6], around(w, 0.8), 13, 0.9, "gray", 0.4, fold=0.3, peak=0.35)
        p, d, t = q.tips(main, 240, 0, 0.80)
        k = (t - 0.80) / 0.20
        turn = np.arange(240) * GOLDEN
        far = 1.75 * np.sin(np.pi * np.clip(k * 0.86 + 0.12, 0, 1)) * q.u(0.2, 1, 240)
        out = np.c_[np.cos(turn), np.sin(turn), np.full(240, 1.1)] * far[:, None]
        q.balls("plume", p + out, 0.2, 2.2, out + [0, 0, 1.0])


def sowthistle(q, bristly=False):
    main = q.stem((0, 0, 0), UP, 62 if not bristly else 44, 0.62, 0.3, "stem", n=14)
    p, d, t = q.tips(main, 13, 0, 0.03)
    for i in range(13):
        size = (22 if not bristly else 17) * (1 - 0.6 * t[i])
        edge, _ = q.leaf(
            p[i], around(i * GOLDEN, 0.5), size, size * 0.42, "leaf", 0.45, 5 if not bristly else 0, 0.5, wave=0.05
        )
        if bristly:
            q.hairs("silk", [np.array([a, a + [0, 0, 0.5]]) for a in edge.reshape(-1, 3)], 0.04, 0.01)
    for i in range(9):
        b = q.stem(main[8 + i % 6], around(i * GOLDEN, 0.75), q.u(9, 19), 0.2, 0.14, "stem", 0.6, 0.04, 8)
        x = unit(b[-1] - b[-2])
        if i % 4 == 3:
            q.cup("stem", b[-1], x, 1.7, 1.1)
        else:
            q.head("yellow", b[-1], x, 17, 1.75, 0.36, 4)


def mustard(q):
    main = q.stem((0, 0, 0), UP, 96, 0.6, 0.2, "stem", n=16)
    for i in range(7):
        q.leaf(main[1 + i // 2], around(i * GOLDEN, 0.45), 21 - 1.6 * i, 7.5 - 0.6 * i, "leaf", 0.5, 4, 0.45, peak=0.62)
    lines = [main]
    for i in range(14):
        k = 4 + i % 11
        lines.append(
            q.stem(main[k], around(i * GOLDEN, 0.75), 44 * (1.12 - 0.055 * k), 0.2, 0.07, "stem", 0.45, 0.05, 11)
        )
    for line in lines:
        x = unit(line[-1] - line[-2])
        for j in range(13):
            out = around(j * GOLDEN, 0.45)
            at = line[-1] - x * (j * 0.36) + out * (0.5 + 0.10 * j) + UP * 0.6
            q.hairs("stem", [np.array([line[-1] - x * (j * 0.36), at])], 0.035, 0.03)
            q.petals("yellow", at, unit(out + UP * 0.7), 4, 0.78, 0.62, 0.15, 0.03, peak=0.7)
        p, d, t = q.tips(line, 22, 0, 0.45)
        q.hairs("stem", [np.array([a, a + around(j * GOLDEN, 1.2) * 1.9]) for j, a in enumerate(p[:18])], 0.085, 0.03)


def burclover(q):
    for i in range(28):
        w = i * GOLDEN
        line = q.stem((0, 0, 0.3), around(w, 0.35 + 0.033 * i), q.u(13, 23), 0.12, 0.07, "stem", 0.28, 0.07, 11)
        for j in range(2, 11):
            out = around(j * 2.2 + w, 0.8)
            e = line[j] + out * q.u(1.2, 2.6)
            q.hairs("stem", [np.array([line[j], e])], 0.05, 0.04)
            q.clover(e, around(j * 2.2 + w, 0.2), 1.5, "bright" if j % 3 else "leaf")
            if j % 3 == 1:
                q.balls("yellow", e + around(j, 1.0) * 1.2 + q.r.normal(0, 0.15, (5, 3)), 0.15, 1.6, UP)
            if j % 5 == 0:
                at = line[j] + around(j + 2, 0.7) * 1.1
                q.balls("bur", at, 0.34)
                q.thorns("bur", at - UP * 0.3, UP, 26, 0.32, 0.32, 0.028, 0, 1.3)


def sweetclover(q, tall=112, color="white", count=26):
    main = q.stem((0, 0, 0), UP, tall * 0.8, 0.5, 0.2, "stem", n=16)
    for i in range(count):
        k = 2 + i % 13
        w = i * GOLDEN
        b = q.stem(main[k], around(w, 0.72), tall * 0.42 * (1.1 - 0.05 * k), 0.17, 0.06, "stem", 0.6, 0.05, 12)
        for j in range(1, 8):
            q.clover(b[j] + around(w + j * 2, 0.5) * 1.1, around(w + j * 2, 0.25), 1.7, "leaf" if j % 2 else "bright")
        for j in (7, 9, 11):
            s = q.stem(b[j], around(w + j * 2.1, 0.95), tall * 0.075, 0.05, 0.03, "stem", 0.4, 0.04, 7)
            p, d, t = q.tips(s, 42, 0, 0.15)
            turn = np.arange(42) * GOLDEN
            out = np.c_[np.cos(turn), np.sin(turn), np.full(42, -0.35)] * (0.42 * (1.1 - 0.6 * t))[:, None]
            q.balls(color, p + out, 0.155, 1.9, out)


def campion(q):
    for i in range(10):
        q.leaf((0, 0, 0.3), around(i * GOLDEN, 0.55), q.u(9, 13), 3.0, "wool", 0.4, peak=0.6)
    for i in range(6):
        w = i * 1.05
        main = q.stem((0, 0, 0), around(w, 1.36), q.u(38, 50), 0.26, 0.17, "wool", 0.2)
        for k in (3, 6, 8):
            for side in (0, np.pi):
                q.leaf(main[k], around(w + k + side, 0.6), 6.8 - 0.4 * k, 1.7, "wool", 0.3)
        tops = [main]
        for side in (0.6, 3.6):
            tops.append(q.stem(main[8], around(w + side, 0.85), q.u(10, 17), 0.14, 0.12, "wool", 0.4, 0.04, 7))
        for line in tops:
            d = unit(line[-1] - line[-2])
            top = q.cup("wool", line[-1], d, 1.7, 0.85, (0.45, 0.25))
            q.petals("magenta", top, unit(d + [0, -0.55, 0.2]), 5, 1.85, 1.75, 0.10, 0.1, peak=0.80, notch=0.12)
            q.balls("blush", top + unit(d + [0, -0.55, 0.2]) * 0.2, 0.17)


def dock(q):
    for i in range(12):
        size = q.u(20, 29)
        q.leaf((0, 0, 0.3), around(i * GOLDEN, 0.75), size, size * 0.19, "leaf", 0.55, wave=0.16, peak=0.45, n=19)
    main = q.stem((0, 0, 0), UP, 84, 0.6, 0.2, "rust", n=16, wobble=0.015)
    lines = [(main, 0.42, 900, 1.8)]
    for i in range(11):
        k = 6 + i % 8
        lines.append(
            (
                q.stem(main[k], around(i * GOLDEN, 1.0), 27 * (1.35 - 0.065 * k), 0.17, 0.07, "rust", 0.5, 0.03, 10),
                0.14,
                260,
                1.35,
            )
        )
    for line, low, n, reach in lines:
        q.fuzz("rust", line, n, reach, 0.34, low, 0.55)
    for k in (3, 5, 7):
        q.leaf(main[k], around(k * 2.0, 0.8), 14, 2.4, "leaf", 0.5, wave=0.14, n=15)


def klamathweed(q):
    for i in range(6):
        w = i * 1.05 + q.u(0, 0.4)
        main = q.stem((0, 0, 0), around(w, 1.36), q.u(42, 54), 0.22, 0.13, "stem", 0.15)
        for k in range(2, 11):
            for side in (0, np.pi):
                q.leaf(main[k], around(k * 1.57 + side + w, 0.5), 2.7, 0.85, "leaf", 0.2)
        for j in range(8):
            b = q.stem(main[7 + j % 5], around(w + j * GOLDEN, 0.9), q.u(7, 14), 0.09, 0.06, "stem", 0.5, 0.05, 6)
            d = unit(unit(b[-1] - b[-2]) + [0, -0.5, 0.3])
            q.petals("yellow", b[-1], d, 5, 1.25, 0.66, 0.12, 0.03, peak=0.6)
            q.brush("straw", b[-1], d, 26, 0.72, 0.85, 0.022)
            q.leaf(b[3], around(w + j, 0.6), 1.8, 0.6, "leaf", 0.2)


def foxglove(q):
    for i in range(12):
        size = q.u(20, 29)
        q.leaf((0, 0, 0.4), around(i * GOLDEN, 0.5), size, size * 0.38, "leaf", 0.45, wave=0.05, peak=0.5, n=13)
    main = q.stem((0, 0, 0), UP, 124, 0.75, 0.25, "stem", n=18, wobble=0.012)
    p, d, t = q.tips(main, 9, 0, 0.05)
    for i in range(5):
        q.leaf(p[i], around(i * GOLDEN, 0.7), 17 * (1 - 0.6 * t[i]), 5.6 * (1 - 0.6 * t[i]), "leaf", 0.4)
    n = 46
    p, d, t = q.tips(main, n, 0, 0.44)
    for i in range(n):
        k = (t[i] - 0.44) / 0.56
        size = 5.0 * (1 - 0.86 * k**1.5)
        w = -np.pi / 2 + 1.25 * np.sin(i * 2.4)
        out = around(w, -0.35 - 0.35 * (1 - k))
        foot = p[i] + around(w, 0.2) * 0.8
        line = foot + out * np.linspace(0, size, 9)[:, None] - UP * (0.12 * size * np.linspace(0, 1, 9) ** 2)[:, None]
        s = np.linspace(0, 1, 9)
        wide = size * (0.10 + 0.17 * s**0.55 + 0.10 * np.clip(s - 0.8, 0, 1) * 4)
        if k > 0.8:
            q.balls("bright", foot + out * size * 0.4, size * 0.3, 1.5, out)
            continue
        pt, f = tube(line, wide, 12, 0.92, close=False)
        q.add("bell", pt, f)
        q.balls("dark", foot + out * size * 0.72, size * 0.13)
        q.petals("bright", foot, out, 5, size * 0.3, size * 0.16, 0.7)


def sunflower(q):
    main = q.stem((0, 0, 0), UP, 118, 0.95, 0.45, "stem", n=16)
    tops = [main]
    for i, k in enumerate((8, 10, 11, 13)):
        tops.append(q.stem(main[k], around(i * GOLDEN + 0.4, 0.8), 40 - 2 * k, 0.42, 0.3, "stem", 0.5, 0.04, 9))
    p, d, t = q.tips(main, 13, 0, 0.12)
    for i in range(13):
        s = q.stem(p[i], around(i * GOLDEN, 0.5), 5, 0.18, 0.12, "stem", -0.1, 0.03, 4)
        q.leaf(
            s[-1],
            around(i * GOLDEN, 0.1),
            15 * (1 - 0.4 * t[i]),
            11 * (1 - 0.4 * t[i]),
            "leaf",
            0.4,
            peak=0.30,
            wave=0.03,
        )
    for i, line in enumerate(tops):
        d = unit(unit(line[-1] - line[-2]) + [q.u(-0.5, 0.5), -1.5, 0.2])
        at, s = line[-1], (1.15 if i == 0 else 0.9)
        q.petals("bright", at, d, 12, 2.6 * s, 0.9 * s, 0.05, 1.0 * s)
        q.petals("yellow", at + d * 0.3, d, 18, 4.1 * s, 1.35 * s, 0.06, 1.5 * s, peak=0.5)
        q.petals("yellow", at + d * 0.45, d, 15, 3.6 * s, 1.2 * s, 0.22, 1.4 * s, peak=0.5)
        n = 150
        a, b = across(d)
        k = np.arange(n)
        far = 1.75 * s * np.sqrt((k + 0.5) / n)
        w = k * GOLDEN
        disk = (
            at + (np.cos(w) * far)[:, None] * a + (np.sin(w) * far)[:, None] * b + d * (0.75 - 0.10 * far**2)[:, None]
        )
        q.balls("dark", disk, 0.21)


def teasel(q):
    main = q.stem((0, 0, 0), UP, 112, 0.75, 0.35, "stem", n=16, wobble=0.012)
    tops = [main]
    for i, k in enumerate((8, 8, 11, 11)):
        tops.append(q.stem(main[k], around(i * np.pi + 0.3 * k, 1.0), 44 - 1.6 * k, 0.36, 0.28, "stem", 0.6, 0.02, 9))
    for i in range(8):
        k = 2 + i // 2 * 3
        size = 30 - 2.4 * k
        q.leaf(main[min(k, 13)], around(i * np.pi + k * 0.8, 0.6), size, size * 0.2, "leaf", 0.4, fold=0.4)
    p, d, t = q.tips(main, 130, 0, 0.05)
    q.hairs("spine", [np.array([a, a + around(i * GOLDEN, 0) * 1.1]) for i, a in enumerate(p)], 0.05, 0.015)
    for line in tops:
        d, at = unit(line[-1] - line[-2]), line[-1]
        q.cup("seedgreen", at, d, 6.8, 3.7, (0.42, 0.42))
        a, b = across(d)
        n = 420
        k = (np.arange(n) + 0.5) / n
        w = np.arange(n) * GOLDEN
        far = 1.85 * (k * (1 - k) * 4) ** 0.42
        out = np.cos(w)[:, None] * a + np.sin(w)[:, None] * b
        foot = at + d * (6.8 * k)[:, None] + out * (far * 0.9)[:, None]
        band = np.abs(k - 0.52) < 0.15
        q.hairs(
            "straw", [np.array([f, f + unit(o + d * 0.9) * 1.05]) for f, o in zip(foot[~band], out[~band])], 0.055, 0.02
        )
        q.balls("lilac", foot[band] + out[band] * 0.4, 0.27)
        q.hairs("lilac", [np.array([f, f + o * 0.95]) for f, o in zip(foot[band], out[band])], 0.05, 0.05)
        rays = []
        for j in range(9):
            o = np.cos(j * 0.7) * a + np.sin(j * 0.7) * b
            s = np.linspace(0, 1, 7)[:, None]
            rays.append(at + o * 1.2 + o * 3.6 * s + d * (7.5 * s**1.9) - d * 0.4 * s)
        q.hairs("spine", rays, 0.12, 0.03)


def pineappleweed(q):
    for i in range(17):
        w = i * GOLDEN
        line = q.stem((0, 0, 0), around(w, 1.35 - 0.035 * i), q.u(9, 15), 0.13, 0.08, "stem", 0.45, 0.06, 9)
        for j in range(1, 8):
            f = q.stem(line[j], around(w + j * 2.3, 0.55), 3.0, 0.05, 0.03, "bright", 0.1, 0.03, 6)
            q.hairs(
                "bright",
                [np.array([f[k], f[k] + around(w + j * 2.3 + s, 0.5) * 0.85]) for k in range(1, 6) for s in (-1, 1)],
                0.05,
                0.03,
            )
        for at, d in ((line[-1], unit(line[-1] - line[-2])), (line[6] + around(w + 2, 0.9) * 2.6, around(w + 2, 1.1))):
            q.hairs("stem", [np.array([line[6], at])], 0.05, 0.05)
            q.petals("bright", at, d, 9, 0.55, 0.24, 0.3)
            n = 60
            k = (np.arange(n) + 0.5) / n
            a, b = across(d)
            turn = np.arange(n) * GOLDEN
            far = 0.46 * np.sqrt(1 - k**1.6)
            q.balls(
                "pale",
                at + d * (1.0 * k)[:, None] + (np.cos(turn) * far)[:, None] * a + (np.sin(turn) * far)[:, None] * b,
                0.1,
            )


def blackberry(q):
    for i in range(7):
        w = (0.2, 2.9, 0.9, 2.2, 4.0, 5.4, 1.5)[i]
        line = q.stem(
            (q.u(-5, 5), q.u(-3, 3), 0),
            around(w, 1.25),
            q.u(80, 118),
            0.55,
            0.25,
            "rust" if i % 2 else "stem",
            -0.75,
            0.05,
            18,
        )
        p, d, t = q.tips(line, 14, 0, 0.12)
        q.hairs(
            "spine",
            [np.array([a, a + around(j * GOLDEN, 0.1) * 0.8]) for j, a in enumerate(q.tips(line, 70, 0)[0])],
            0.07,
            0.015,
        )
        for j in range(14):
            v = j * GOLDEN + w
            s = q.stem(p[j], around(v, 0.7), 4.5, 0.12, 0.09, "stem", 0.1, 0.03, 4)
            for k in (-1.7, -0.85, 0, 0.85, 1.7):
                q.leaf(s[-1], around(v + k, 0.2), 7.2 - 1.2 * abs(k), 4.6 - 0.8 * abs(k), "leaf", 0.4, peak=0.45)
            if j < 6:
                continue
            for k in range(4):
                at = p[j] + around(v + 1.5 + k * 1.2, 0.8) * q.u(3.5, 7)
                q.hairs("stem", [np.array([p[j], at])], 0.07, 0.06)
                o = unit(around(v + 1.5 + k, 0.6) + [0, -0.7, 0.2])
                if k % 3 == 2:
                    q.balls("berry", at + q.r.normal(0, 0.42, (22, 3)), 0.3)
                    continue
                q.petals("blush", at, o, 5, 1.5, 1.25, 0.1, 0.12, peak=0.65)
                q.brush("straw", at, o, 30, 0.7, 1.1, 0.03)


def nameless(q):
    main = q.stem((0, 0, 0), UP, 40, 0.3, 0.12, "stem", n=12)
    p, d, t = q.tips(main, 20, 0, 0.05)
    for i in range(20):
        size = 8.5 * (1 - 0.6 * t[i])
        q.leaf(p[i], around(i * GOLDEN, 0.55), size, size * 0.32, "leaf" if i % 3 else "bright", 0.35)
    for i in range(6):
        b = q.stem(main[5 + i], around(i * GOLDEN + 1, 0.8), 13 - i, 0.1, 0.05, "stem", 0.6, 0.04, 8)
        q.fuzz("seedgreen", b, 40, 0.5, 0.18, 0.5)


def meadow(q):
    """A tuft of sedge and grass, for the meadow around the weeds."""
    for i in range(170):
        turn, way = q.u(0, 6.3), q.u(0, 6.3)
        foot = np.array([np.cos(turn), np.sin(turn), 0]) * q.u(0, 7)
        mat = ("leaf", "bright", "leaf", "gray", "bright", "leaf")[i % 6]
        q.leaf(foot, around(way, q.u(0.95, 1.45)), q.u(24, 50), 0.95, mat, q.u(0.15, 0.7), fold=0.3, peak=0.35)
    for i in range(7):
        way = i * GOLDEN
        main = q.stem(
            (np.cos(way) * 4, np.sin(way) * 4, 0), around(way, 1.40), q.u(42, 60), 0.13, 0.07, "stem", 0.05, 0.02, 14
        )
        q.fuzz("seedgreen" if i % 3 else "straw", main, 80, 0.9, 0.22, 0.78)


# name, how it grows, and how many different plants of it
KINDS = {
    "bullthistle": (bullthistle, 3),
    "goosefoot": (goosefoot, 2),
    "knapweed": (knapweed, 3),
    "lambsquarters": (lambsquarters, 2),
    "starthistle": (starthistle, 2),
    "mullein": (mullein, 2),
    "lettuce": (lettuce, 2),
    "pepperweed": (pepperweed, 2),
    "salsify": (salsify, 2),
    "cocklebur": (cocklebur, 1),
    "velvetgrass": (velvetgrass, 1),
    "sowthistle": (sowthistle, 1),
    "mustard": (mustard, 1),
    "burclover": (burclover, 1),
    "whiteclover": (sweetclover, 1),
    "campion": (campion, 1),
    "dock": (dock, 1),
    "klamathweed": (klamathweed, 1),
    "yellowclover": (lambda q: sweetclover(q, 56, "yellow", 20), 1),
    "foxglove": (foxglove, 1),
    "sunflower": (sunflower, 1),
    "teasel": (teasel, 1),
    "pineappleweed": (pineappleweed, 1),
    "clammygoosefoot": (lambda q: goosefoot(q, 27, 1), 1),
    "blackberry": (blackberry, 1),
    "oxtongue": (lambda q: sowthistle(q, True), 1),
    "nameless": (nameless, 1),
    "meadow": (meadow, 2),
}


def picture(name, number, out, samples, width):
    s = stage.reset(width, width * 2, samples)
    s.render.film_transparent = True
    s.view_settings.view_transform, s.view_settings.look = "Standard", "None"  # petals keep their full color
    mats = {k: stage.material(k, a, 0.55, b, 0.35, thin=thin, spec=0.25) for k, (a, b, thin) in COLORS.items()}
    plant = Plant(100 * number + 7)
    KINDS[name][0](plant)
    side, high = plant.build(mats)
    # The frame is twice as high as wide, and the foot of the plant stands in the middle of its lower edge. A plant that
    # spreads out loses the ends of a few leaves
    tall = np.clip(side * 4.04, high * 1.05, high * 1.4)
    c = bpy.data.cameras.new("camera")
    c.type, c.ortho_scale, c.clip_end = "ORTHO", tall * 1.02, 4000
    o = bpy.data.objects.new("camera", c)
    lean = 0.20
    stage.aim(o, (0, -900 * np.cos(lean), tall / 2 + 900 * np.sin(lean)), (0, 0, tall / 2))
    s.collection.objects.link(o)
    s.camera = o
    # a low sun from the back left lets the petals and leaves glow, and the sky lights the side toward us
    stage.lamp("SUN", (-7, 9, 9), (0, 0, 0), 3.4, (1.0, 0.86, 0.66), angle=0.03)
    stage.lamp("SUN", (-6, -10, 9), (0, 0, 0), 1.9, (1.0, 0.95, 0.88), angle=0.3)
    w = bpy.data.worlds.new("w")
    s.world = w
    if hasattr(w, "use_nodes"):
        w.use_nodes = True
    back = next(n for n in w.node_tree.nodes if n.type == "BACKGROUND")
    back.inputs[0].default_value, back.inputs[1].default_value = (0.62, 0.74, 0.92, 1), 0.42
    s.render.image_settings.color_mode = "RGBA"
    s.render.filepath = str(out / f"{name}{number}.png")
    bpy.ops.render.render(write_still=True)
    return round(tall * 1.02, 1)


if __name__ == "__main__":
    OUT = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    ONLY = sys.argv[2].split(",") if len(sys.argv) > 2 and sys.argv[2] != "all" else list(KINDS)
    SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 64
    WIDTH = int(sys.argv[4]) if len(sys.argv) > 4 else 256
    note = OUT / "tall.json"
    for name in ONLY:
        for number in range(KINDS[name][1]):
            tall = picture(name, number, OUT, SAMPLES, WIDTH)
            known = json.loads(note.read_text()) if note.exists() else {}
            known[f"{name}{number}"] = tall
            note.write_text(json.dumps(known))
