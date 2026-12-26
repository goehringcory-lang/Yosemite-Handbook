"""Life in a meadow: a wetland cut open. Everything has its true size.

    python scene.py MEADOW.blend [fine]        builds it and saves it
    python shoot.py MEADOW.blend OUT.png ...   takes a picture (shoot.py)

What is real in it and what is made up: README.md. Needs bpy, numpy, and scikit-image."""

import math
import sys
import time

import bpy
import numpy as np

import kit3d as k
import land as L
import mats
import plants as p
from kit_np import fbm, smooth

T0 = time.time()
say = lambda *a: print(*a, round(time.time() - T0, 1), "s", flush=True)
W, H = 2600, 1040
WIDE = 7.6  # meters across the picture at the cut
TOP = 1.70  # how far the picture reaches above the ground at the cut
AWAY, EYE = 6.5, 0.86  # the camera
TALL = WIDE * H / W

OUT = sys.argv[1]
FINE = "fine" in sys.argv
sc = k.start(W, H, 32)
sc.render.film_transparent = False


def camera():
    c = bpy.data.cameras.new("cam")
    o = bpy.data.objects.new("cam", c)
    sc.collection.objects.link(o)
    sc.camera = o
    c.sensor_width = 36
    c.lens = 36 * AWAY / WIDE
    c.shift_y = ((TOP + (TOP - TALL)) / 2 - EYE) / WIDE
    c.clip_start, c.clip_end = 0.05, 9000
    o.location = (0, -AWAY, EYE)
    o.rotation_euler = (math.pi / 2, 0, 0)
    c.dof.use_dof = True
    c.dof.focus_distance = AWAY + 0.15
    c.dof.aperture_fstop = 3.6
    return o


def at(x, z):
    """A place in the plane of the cut as a part of the picture."""
    return (x / WIDE + 0.5, (TOP - z) / TALL)


r = np.random.default_rng(12)
HOLES = [(0.78, 0.085, 0.085, 0.040, 0.10), (3.12, 0.20, 0.17, 0.052, 0.12)]


def fen_part(x, y):
    return 1 - smooth(x + 0.10 * y + 0.25 * fbm(np.asarray(x) * 1.2, np.asarray(y) * 1.2, 77, 2), -0.55, 0.35)


# how much ground each kind covers, in percent, from the plots at the two wells (rounded); then how wide one plant is
FEN = dict(
    kalmia=(34, 0.100),
    holm=(17, 0.075),
    aster=(9, 0.070),
    moss=(20, 0.075),
    rush=(5, 0.050),
    spikerush=(6, 0.050),
    bistort=(4, 0.070),
    seedling=(0.7, 0.090),
    litter=(9, 0.110),
    cotton=(1.6, 0.070),
    inflated=(2.6, 0.080),
)
MEAD = dict(
    buttercup=(27, 0.085),
    aster=(14, 0.075),
    litter=(12, 0.120),
    monkey=(8, 0.060),
    rush=(6, 0.055),
    muhly=(12, 0.055),
    bistort=(6, 0.075),
    spikerush=(5, 0.055),
    gentian=(2, 0.055),
    hairgrass=(5, 0.090),
    holm=(14, 0.075),
    shooting=(5, 0.095),
    seedling=(0.4, 0.090),
)
EDGE = dict(
    hairgrass=(24, 0.090),
    muhly=(24, 0.055),
    litter=(30, 0.120),
    aster=(3, 0.075),
    seedling=(3.0, 0.110),
    holm=(5, 0.075),
)


def clear(x, y):
    """Places that stay free: the vole, the runway, the mound of the gopher, the wells, the stump."""
    if ((x - 0.80) / 0.20) ** 2 + ((y - 0.0) / 0.085) ** 2 < 1:
        return True
    if ((x - 3.16) / 0.30) ** 2 + ((y - 0.28) / 0.24) ** 2 < 1:
        return True
    if any(abs(x - w) < 0.05 and y < 0.07 for w in L.WELLS.values()):
        return True
    return (x - 2.36) ** 2 + (y - 0.40) ** 2 < 0.21**2


def vegetation():
    meshes = {
        n: [mats.build(n, f(s + 1)) for s in range(9 if n not in ("moss", "litter") else 5)] for n, f in p.KINDS.items()
    }
    say("plants made")
    total = 0
    # rows from front to back: (from, to, how many per share of ground, how much larger one plant stands for)
    for y0, y1, dense, big in (
        (0.0, 1.6, 1.25, 1.0),
        (1.6, 4.0, 0.80, 1.05),
        (4.0, 9.0, 0.36, 1.25),
        (9.0, 22.0, 0.13, 1.6),
        (22.0, 60.0, 0.022, 2.6),
    ):
        half = (WIDE / 2 + 0.55) * (AWAY + y1) / AWAY
        area = 2 * half * (y1 - y0)
        for kind in p.KINDS:
            if (
                y0 >= 9
                and kind in ("moss", "monkey", "gentian", "seedling", "spikerush", "muhly")
                or y0 >= 22
                and kind in ("cotton", "bistort", "shooting")
            ):
                continue
            share = max(t.get(kind, (0, 0.1))[0] for t in (FEN, MEAD, EDGE)) / 100
            size = max(t.get(kind, (0, 0.0))[1] for t in (FEN, MEAD, EDGE))
            if not share:
                continue
            n = int(area * dense * share / (size * size * 0.80))
            x, y = r.uniform(-half, half, n), r.uniform(y0, y1, n)
            f = fen_part(x, y)
            e = smooth(x - 0.05 * y, 2.5, 3.6)
            q = (
                f * FEN.get(kind, (0,))[0]
                + (1 - f) * (1 - e) * MEAD.get(kind, (0,))[0]
                + (1 - f) * e * EDGE.get(kind, (0,))[0]
            )
            # plants stand in patches
            patch = smooth(fbm(x * 0.9 + hash(kind) % 97, y * 0.9, 80 + len(kind), 3), -0.38, 0.30)
            keep = r.random(n) < q / 100 / share * (0.25 + 1.1 * patch)
            z = L.height(x, y)
            keep &= ~((z < -0.016) & (f > 0.4) & ~np.isin(kind, ["inflated", "spikerush", "holm"]))
            # low plants in front of the pool, so that its water shows
            if kind not in ("moss", "monkey"):
                keep &= ~((np.abs(x + 2.62) < 0.78 + 0.1 * np.sin(y * 9)) & (y < 0.95) & (r.random(n) < 0.95))
            for a, b, c in zip(x[keep], y[keep], z[keep]):
                if y0 == 0 and clear(a, b):
                    continue
                s = big * r.uniform(0.78, 1.18)
                mats.place(
                    meshes[kind][r.integers(len(meshes[kind]))],
                    (a, b, c - 0.004),
                    r.uniform(0, 6.283),
                    s,
                    (r.normal(0, 0.06), r.normal(0, 0.06)),
                )
                total += 1
    say("plants placed", total)


ground = L.Land(0.0035 if FINE else 0.007, HOLES)
say("land")
vegetation()
import far  # noqa: E402

far.sky()
far.forest(r)
far.ridge()
say("far")
import things  # noqa: E402

things.build(["wells", "animals"])
say("things")
camera()
bpy.ops.wm.save_as_mainfile(filepath=OUT, compress=False)
say("saved")
