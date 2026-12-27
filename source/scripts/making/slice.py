"""The slice of the Earth in Blender.  python slice.py OUT_FOLDER WIDTH SAMPLES SECOND [SECOND ...]   or   FROM:TO:STEP"""

import math, os, sys, time
import numpy as np
import bpy
import kit
from kit import Mat, Mesh, S
from story import *
from earth import *

FRONT = -0.6  # km: the cut face lies a little before the first row of the land


def wave(x, seed):
    return np.sin(x * 0.71 + seed) * 0.5 + np.sin(x * 1.63 + seed * 2.1) * 0.28 + np.sin(x * 3.7 + seed * 0.7) * 0.14


# ---------- the camera: second, place it looks at (km east, km up), width of the view in km, turn and height of the camera
# in degrees, and how far behind the cut face it looks (km)
SHOTS = [
    (0.0, 134, -0.5, 84, -30, 13),
    (9.0, 140, -8, 130, -24, 16),
    (13.2, 200, -46, 420, -13, 23),
    (17.2, 200, -46, 330, 3, 19),
    (21.0, 212, -52, 286, 8, 16),
    (24.0, 238, -50, 168, 6, 11),
    (26.4, 240, -20, 96, 3, 9),
    (29.0, 235, -6.4, 52, -3, 8),
    (33.0, 236, -6.6, 48, 1, 7),
    (40.0, 242, -7, 48, 4, 7),
    (44.0, 255, -7.4, 46, 2, 7),
    (52.0, 258, -7.6, 44, -5, 7),
    (61.0, 258, -7.4, 46, 3, 8),
    (65.2, 206, -44, 400, -4, 21),
    (67.3, 210, -42, 380, 2, 22),
    (70.5, 236, -6, 156, -12, 25),
    (75.5, 236, -4, 152, -5, 22),
    (78.5, 240, -2, 172, 5, 13),
    (81.3, 243, 0, 164, 12, 15),
    (83.3, 246, 3, 112, 8, 25, 6),
    (85.8, 250, 7, 34, 2, 38, 14),
]
SHIFT = -0.055  # everything stands a little to the right, because the words stand on the left


def view(t):
    k = [s[0] for s in SHOTS]
    f = lambda i, log=False: (
        math.exp(follow([(a[0], math.log(a[i])) for a in SHOTS], t)) if log else follow([(a[0], a[i]) for a in SHOTS], t)
    )
    return f(1), f(2), f(3, True), f(4), f(5), follow([(a[0], a[6] if len(a) > 6 else 0) for a in SHOTS], t)


class Slice:
    def __init__(s):
        s.sc = kit.clean()
        s.cam = kit.Camera()
        s.cam.c.shift_x = SHIFT
        s.materials()
        s.objects()
        s.lights()
        s.puffball = kit.ball(3)
        s.pea = kit.ball(2)

    # ---------- how everything looks
    def materials(s):
        # the land
        m = s.m_land = Mat("land")
        h = m.attr("h")
        p = m.attr("km", "Vector")
        x, y, _ = m.xyz(p)
        up = m.xyz(m.normal())[2]
        today = m.val("today")
        gran = m.attr("gran")
        fresh = m.attr("fresh")
        dead = m.val("dead")
        n1 = m.noise(p, 0.06, 6, 0.6)
        n2 = m.noise(p, 0.45, 5, 0.62)
        n3 = m.noise(p, 2.2, 4, 0.6)
        e = h + (n1 - 0.5) * 1.1 + (n2 - 0.5) * 0.7
        forest = m.mix(n2.step(0.30, 0.72), (0.028, 0.075, 0.022), (0.105, 0.150, 0.042))
        forest = m.mix(n1.step(0.45, 0.75) * 0.6, forest, (0.17, 0.175, 0.060))
        forest = m.mix(n3.step(0.3, 0.75) * 0.45, forest, (0.016, 0.042, 0.015))
        dry = m.mix(n2.step(0.3, 0.7), (0.21, 0.175, 0.075), (0.115, 0.125, 0.045))
        stone = m.mix(n3.step(0.3, 0.75), (0.20, 0.165, 0.13), (0.33, 0.285, 0.235))
        ash = m.mix(n2.step(0.35, 0.7), (0.085, 0.068, 0.060), (0.19, 0.155, 0.135))
        low = m.mix(e.step(0.25, 0.75), m.mix(today, forest, dry), forest)
        # 500 million years ago nothing grew on land. Plants begin along the shore and spread inland in patches
        bare = m.mix(n2.step(0.32, 0.7), (0.27, 0.195, 0.135), (0.155, 0.115, 0.09))
        bare = m.mix(n1.step(0.42, 0.66) * 0.75, bare, (0.235, 0.20, 0.17))
        bare = m.mix(n3.step(0.35, 0.75) * 0.5, bare, (0.115, 0.09, 0.075))
        moss = m.mix(n3.step(0.3, 0.7), (0.085, 0.115, 0.035), (0.16, 0.165, 0.065))
        edge = (dead - 0.5) * 2.3 - (n1 - 0.5) * 3.0 - (n2 - 0.5) * 1.3 + (h.step(0.1, 1.3) - 0.5) * 0.5
        low = m.mix(edge.step(-0.32, -0.02), low, moss)
        low = m.mix(edge.step(-0.05, 0.05), low, bare)
        col = m.mix(e.step(1.75, 2.5), low, stone)
        steep = up.step(0.80, 0.55)
        col = m.mix(steep * 0.8, col, stone)
        col = m.mix(fresh, col, m.mix((n3 * 0.5 + n1 * 0.5).step(0.42, 0.6), ash, (0.30, 0.26, 0.23)))
        granite = m.mix(n3.step(0.25, 0.8), (0.215, 0.205, 0.190), (0.40, 0.38, 0.345))
        high = m.mix(e.step(2.35, 2.95), col, granite)
        col = m.mix(today, col, high)
        col = m.mix(gran * (n2 * 0.7 + n3 * 0.55 + n1 * 0.5).step(0.78, 1.02) * 0.92, col, granite)
        desert = m.mix(n2.step(0.3, 0.7), (0.30, 0.235, 0.155), (0.20, 0.175, 0.115))
        col = m.mix(today * x.step(287, 293) * e.step(3.1, 2.4), col, desert)
        col = m.mix(h.step(0.09, 0.03) * (1 - today), col, (0.36, 0.31, 0.22))
        bed = m.mix(n2.step(0.3, 0.7), (0.13, 0.125, 0.115), (0.21, 0.19, 0.16))
        col = m.mix(h.step(0.015, -0.05), col, bed)
        col = m.mix(m.attr("lake"), col, (0.02, 0.075, 0.115))
        m.out(col, rough=0.9, spec=0.12, bump=m.bump(n3 * 0.55 + n2 * 0.45, 0.045, 0.55))
        # the crust: folded layers of an old sea floor. rest: where this rock lay before anything moved (km east, km deep)
        m = s.m_crust = Mat("crust")
        r = m.attr("rest", "Vector")
        x, _, z = m.xyz(r)
        hot = m.attr("glow")
        p = m.vec(x, 0.0, z)
        big = m.noise(p, 0.030, 3, 0.5)
        mid = m.noise(p, 0.12, 4, 0.55)
        fine = m.noise(p, 0.9, 5, 0.62)
        q = z + (big - 0.5) * 20 + (mid - 0.5) * 5.2 + (x * 0.42).sin() * 0.8 + (fine - 0.5) * 0.5
        k = q / 1.25
        lay = k.floor()
        edge = k.fract()
        a = m.hash(lay)
        b = m.hash(lay + 37.3)
        tone = m.ramp(
            a,
            [
                (0, (0.110, 0.090, 0.080)),
                (0.2, (0.235, 0.165, 0.110)),
                (0.38, (0.35, 0.27, 0.18)),
                (0.52, (0.155, 0.150, 0.155)),
                (0.68, (0.46, 0.39, 0.29)),
                (0.8, (0.20, 0.125, 0.09)),
                (0.92, (0.27, 0.26, 0.25)),
                (1, (0.40, 0.32, 0.22)),
            ],
            "CONSTANT",
        )
        lam = (q * 5.2 + b * 9).sin() * 0.5 + 0.5
        tone = m.mix(lam * 0.35, tone, m.mix(0.5, tone, (0.06, 0.05, 0.045)))
        tone = m.mix(fine.step(0.45, 0.75) * 0.35, tone, (0.42, 0.37, 0.30))
        deep = m.mix(mid.step(0.3, 0.7), (0.085, 0.068, 0.064), (0.155, 0.118, 0.100))
        tone = m.mix(z.step(12, 26), tone, deep)
        crack = m.cells(m.vec(x * 0.8 + (mid - 0.5) * 6, 0.0, z * 0.55 + (big - 0.5) * 9), 0.16, "DISTANCE_TO_EDGE")
        tone = m.mix(crack.step(0.018, 0.0) * mid.step(0.42, 0.6) * 0.5, tone, (0.03, 0.024, 0.02))
        fault = m.attr("fault")
        tone = m.mix(fault, tone, (0.012, 0.009, 0.008))
        hgt = edge.step(0.0, 0.16) * 0.5 + b * 0.55 + fine * 0.6 + lam * 0.12 - crack.step(0.02, 0.0) * mid.step(0.42, 0.6) * 0.3
        warm = m.mix(hot, tone, m.mix(0.5, tone, (0.62, 0.13, 0.03)))
        m.out(
            warm,
            rough=0.86,
            spec=0.2,
            bump=m.bump(hgt, m.val("relief", 0.05), 0.8),
            glow=m.ramp(hot, [(0, (0, 0, 0)), (0.35, (0.10, 0.008, 0.001)), (0.75, (0.9, 0.11, 0.012)), (1, (1, 0.32, 0.06))]),
            power=hot * 0.85,
        )
        # the plate: l along the plate, d into it
        m = s.m_slab = Mat("slab")
        l = m.attr("l")
        d = m.attr("d")
        y = m.xyz(m.pos())[1]
        run = l - m.val("slide")
        p = m.vec(run, y * 10, d)
        f = m.noise(p, 0.55, 6, 0.62)
        g = m.noise(p, 0.11, 4, 0.55)
        pil = m.cells(m.vec(run * 0.55, 0.0, d), 1.6, "DISTANCE_TO_EDGE")
        dike = ((run * 3.2 + (g - 0.5) * 5).sin() * 0.5 + 0.5) * m.val("still", 1.0) + 0.5 * (1 - m.val("still2", 1.0))
        band = (run * 0.1208).sin() * 0.5 + 0.5
        sed = m.mix(f.step(0.3, 0.7), (0.30, 0.25, 0.17), (0.42, 0.36, 0.26))
        basalt = m.mix(pil.step(0.0, 0.16), (0.012, 0.016, 0.019), m.mix(f, (0.035, 0.050, 0.058), (0.085, 0.105, 0.115)))
        dikes = m.mix(dike, (0.030, 0.040, 0.044), (0.080, 0.095, 0.098))
        gab = m.mix(f.step(0.35, 0.65), (0.055, 0.065, 0.060), (0.125, 0.130, 0.115))
        man = m.mix((f * 0.6 + g * 0.4).step(0.35, 0.65), (0.060, 0.085, 0.062), (0.115, 0.145, 0.098))
        man = m.mix(band.step(0.75, 0.97) * 0.5, man, (0.040, 0.060, 0.050))
        man = m.mix(d.step(26, 52), man, (0.150, 0.105, 0.062))
        c = m.mix(d.step(0.9, 1.3), sed, basalt)
        c = m.mix(d.step(3.6, 4.2), c, dikes)
        c = m.mix(d.step(7, 7.8), c, gab)
        c = m.mix(d.step(10.4, 11), c, man)
        c = m.mix((d - 10.7).abs().step(0.42, 0.1) * 0.7, c, (0.02, 0.02, 0.018))
        v = m.cells(m.vec(run * 0.42 + (g - 0.5) * 22, 0.0, d + (f - 0.5) * 3), 0.115, "DISTANCE_TO_EDGE")
        c = m.mix(v.step(0.022, 0.0) * 0.45 * d.step(10, 13) * g.step(0.4, 0.6), c, (0.018, 0.022, 0.018))
        heat = m.attr("heat")
        hh = (
            pil.step(0.0, 0.2) * d.step(4, 3) * 0.6
            + dike * 0.35 * d.step(3.4, 4.4) * d.step(8, 7)
            + f * 0.7
            + g * 0.3
            - v.step(0.03, 0.0) * g.step(0.4, 0.6) * 0.3
        )
        m.out(c, rough=0.78, spec=0.3, bump=m.bump(hh, 0.055, 0.8), glow=(1, 0.16, 0.02), power=heat * 0.35, alpha=m.attr("fade"))
        # the mantle: solid rock, colored by its heat
        m = s.m_mantle = Mat("mantle")
        r = m.attr("km", "Vector")
        x, _, z = m.xyz(r)
        w = m.val("beat")
        flowx = m.val("flow")
        p = m.vec(x * 0.55 - flowx, 0.0, z)
        a = m.noise(p, 0.035, 5, 0.55, warp=1.4, w=w * 0.012)
        b = m.noise(p, 0.16, 5, 0.6, warp=0.8, w=w * 0.02)
        hot = m.attr("hot")
        k = (z.step(0, 165) * 0.62 + 0.16 + (a - 0.5) * 0.75 + (b - 0.5) * 0.30 + hot * 0.42).clamp(0, 1.2)
        glow = m.ramp(
            k,
            [
                (0, (0.018, 0.003, 0.001)),
                (0.25, (0.085, 0.012, 0.003)),
                (0.45, (0.26, 0.040, 0.006)),
                (0.65, (0.58, 0.115, 0.014)),
                (0.85, (0.95, 0.27, 0.035)),
                (1, (1, 0.45, 0.09)),
            ],
        )
        m.out(
            m.mix(k, (0.055, 0.022, 0.014), (0.17, 0.055, 0.024)),
            rough=0.9,
            spec=0.1,
            bump=m.bump(a * 0.6 + b * 0.5, 0.16, 0.7),
            glow=glow,
            power=m.attr("fade") * (0.30 + hot * 0.42),
            alpha=m.attr("fade"),
        )
        # the stiff root of the continent, and the slices scraped off the sea floor
        m = s.m_root = Mat("root")
        r = m.attr("km", "Vector")
        f = m.noise(r, 0.22, 6, 0.6)
        g = m.noise(r, 0.05, 4, 0.5)
        m.out(
            m.mix((f * 0.5 + g * 0.5).step(0.35, 0.65), (0.052, 0.066, 0.040), (0.110, 0.125, 0.075)),
            rough=0.85,
            spec=0.15,
            bump=m.bump(f + g * 0.5, 0.10, 0.7),
            alpha=m.attr("fade"),
        )
        m = s.m_wedge = Mat("wedge")
        r = m.attr("km", "Vector")
        x, _, z = m.xyz(r)
        f = m.noise(r, 0.6, 6, 0.62)
        g = m.noise(r, 0.11, 4, 0.5)
        u = (x * 0.52 + z * 0.85 + (g - 0.5) * 9) / 5.2
        k = u.floor()
        e = u.fract()
        a = m.hash(k)
        c = m.ramp(
            a,
            [
                (0, (0.16, 0.135, 0.105)),
                (0.25, (0.27, 0.225, 0.155)),
                (0.5, (0.11, 0.115, 0.105)),
                (0.7, (0.34, 0.285, 0.20)),
                (0.88, (0.085, 0.105, 0.10)),
            ],
            "CONSTANT",
        )
        c = m.mix(f.step(0.45, 0.8) * 0.4, c, (0.40, 0.35, 0.26))
        c = m.mix(e.step(0.09, 0.0), c, (0.022, 0.02, 0.018))
        m.out(c, rough=0.85, spec=0.2, bump=m.bump(e.step(0, 0.2) * 0.7 + f * 0.6, 0.07, 0.9))
        # layers that settle on the old sea floor. up: how far a point is above the bottom of the pile, in layers
        m = s.m_mud = Mat("mud")
        r = m.attr("km", "Vector")
        u = m.attr("up") + (m.noise(r, 0.10, 4, 0.5) - 0.5) * 0.5
        k = u.floor()
        e = u.fract()
        a = m.hash(k + 11.7)
        f = m.noise(m.scale(r, (1.0, 1.0, 5.0)), 0.7, 5, 0.6)
        c = m.ramp(
            a,
            [
                (0, (0.46, 0.36, 0.22)),
                (0.22, (0.17, 0.155, 0.15)),
                (0.42, (0.62, 0.57, 0.47)),
                (0.6, (0.30, 0.21, 0.135)),
                (0.78, (0.22, 0.215, 0.20)),
                (0.9, (0.54, 0.43, 0.27)),
            ],
            "CONSTANT",
        )
        c = m.mix(f.step(0.35, 0.7) * 0.35, c, (0.12, 0.10, 0.08))
        cooked = m.val("cooked")
        c = m.mix(cooked * 0.55, c, m.mix(f, (0.12, 0.10, 0.095), (0.26, 0.20, 0.15)))
        m.out(c, rough=0.8, spec=0.25, bump=m.bump(e.step(0, 0.18) * 0.5 + a * 0.4 + f * 0.45, 0.05, 0.9), alpha=m.attr("on"))
        # water
        m = s.m_sea = Mat("sea")
        p = m.attr("km", "Vector")
        t = m.val("beat")
        q = m.val("ripple", 0.55)
        a = m.noise(p, q, 5, 0.62, w=t * 0.22)
        b = m.noise(p, q * 4.2, 3, 0.6, w=t * 0.5)
        d = m.attr("deep")
        c = m.mix(d.step(0, 0.5), (0.050, 0.235, 0.245), (0.012, 0.085, 0.135))
        c = m.mix(d.step(0.5, 4.2), c, (0.004, 0.028, 0.062))
        foam = d.step(0.13, 0.0) * (a * 0.6 + b * 0.5).step(0.45, 0.62)
        m.out(
            m.mix(foam * 0.8, c, (0.75, 0.80, 0.80)),
            rough=0.16,
            spec=0.55,
            bump=m.bump(a * 0.75 + b * 0.25, m.val("chop", 0.10), 0.8),
            alpha=d.step(0.0, 0.03),
        )
        m = s.m_glass = Mat("glass")
        q = m.attr("down")
        p = m.attr("km", "Vector")
        ray = m.noise(m.vec(m.xyz(p)[0] + m.xyz(p)[2] * 0.9, 0.0, m.val("beat") * 0.3), 0.5, 3, 0.6)
        c = m.ramp(
            q, [(0, (0.16, 0.52, 0.60)), (0.12, (0.045, 0.28, 0.38)), (0.5, (0.010, 0.105, 0.185)), (1, (0.004, 0.042, 0.085))]
        )
        m.light(c, 0.62 + ray.step(0.45, 0.8) * q.step(0.9, 0.0) * 0.55, alpha=m.val("thick", 0.86))
        # smoke, clouds, drops of water, crumbs that sink
        m = s.m_puff = Mat("puff")
        f = m.facing(0.35)
        n = m.noise(m.attr("own", "Vector"), 1.6, 4, 0.6)
        dens = m.attr("dens")
        m.out(
            m.mix(m.attr("soot"), (0.80, 0.81, 0.83), (0.20, 0.175, 0.165)),
            rough=1.0,
            spec=0.0,
            glow=(1, 0.33, 0.08),
            power=m.attr("lit") * 1.6,
            alpha=(f.step(0.92, 0.28) * (n.step(0.22, 0.62) * 0.75 + 0.25) * dens).clamp(),
        )
        m = s.m_drop = Mat("drop")
        f = m.facing(0.45)
        m.out((0.10, 0.42, 0.62), rough=0.12, spec=0.8, glow=m.mix(f, (0.10, 0.55, 0.95), (0.55, 0.92, 1)), power=0.9 + f * 0.9)
        m = s.m_crumb = Mat("crumb")
        m.out(m.mix(m.attr("soot"), (0.78, 0.72, 0.58), (0.45, 0.33, 0.20)), rough=0.7, glow=(0.6, 0.58, 0.5), power=0.25)
        s.m_melt = [s.magma(g) for g in GRANITES]
        # what has worn away: the old mountains as a pale skin
        m = s.m_ghost = Mat("ghost")
        f = m.facing(0.30)
        m.light(
            m.mix(f, (0.80, 0.66, 0.48), (1, 0.90, 0.74)),
            0.85,
            alpha=((f.step(0.25, 0.95) * 0.34 + 0.05 + m.attr("front") * 0.8) * m.val("on") * m.attr("edge")).clamp(),
        )

    def magma(s, g):
        """Molten rock that cools to granite. heat: 0 is stone, 1 is fresh magma."""
        m = Mat("melt " + g["name"])
        heat = m.attr("heat")
        r = m.attr("own", "Vector")
        f = m.facing(0.36)
        w = m.val("beat")
        n = m.noise(r, 0.55, 4, 0.55, w=w * 0.16, warp=0.6)
        slow = m.noise(r, 0.16, 3, 0.5, w=w * 0.07, warp=1.2)
        skin = m.cells(m.add(r, m.scale(m.noise(r, 0.7, 3, 0.5, color=True), 1.3)), 0.62, "DISTANCE_TO_EDGE")
        h = heat + (n - 0.5) * 0.20
        # stone: a speckle of pale, pink, gray, and black crystals in the color of this granite
        k = m.cells(r, 13.0, "F1", "Color")
        a, b, _ = m.xyz(k)
        c0 = g["color"]
        light = tuple(min(0.86, v * 1.45 + 0.05) for v in c0)
        dark = tuple(v * 0.34 for v in c0)
        stone = m.mix(a.step(0.60, 0.72), c0, light)
        stone = m.mix(a.step(0.17, 0.10), stone, dark)
        stone = m.mix(b.step(0.80, 0.86) * 0.6, stone, tuple(v * w_ for v, w_ in zip(light, (1.0, 0.80, 0.70))))
        big = m.noise(r, 0.35, 4, 0.55)
        stone = m.mix(big.step(0.35, 0.7) * 0.35, stone, dark)
        if g.get("large"):  # some of these granites carry feldspar crystals as long as a finger
            q = m.cells(r, 3.4, "F1")
            stone = m.mix(q.step(0.17, 0.11), stone, (0.80, 0.66, 0.57))
        crust = m.mix(h.step(0.30, 0.62), (0.030, 0.014, 0.010), (0.10, 0.022, 0.008))
        col = m.mix(h.step(0.10, 0.34), stone, crust)
        core = (
            h
            + (slow - 0.5) * 0.34 * h.step(0.5, 0.9)
            - f * m.val("rim", 0.72)
            - skin.step(0.02, 0.30) * h.step(0.80, 0.42) * 0.50
            + 0.04
        )
        glow = m.ramp(
            core.clamp(0, 1.15) / 1.15,
            [
                (0, (0, 0, 0)),
                (0.14, (0.05, 0.003, 0.001)),
                (0.28, (0.30, 0.014, 0.002)),
                (0.44, (0.80, 0.050, 0.004)),
                (0.60, (1, 0.140, 0.009)),
                (0.78, (1, 0.31, 0.022)),
                (1, (1, 0.60, 0.12)),
            ],
        )
        p = h.step(0.12, 0.40) * (core.clamp(0, 1.2) ** 1.6 * 1.45 + 0.16)
        m.out(
            col,
            rough=m.mix(h.step(0.15, 0.5), (0.62,) * 3, (0.30,) * 3),
            spec=0.38,
            bump=m.bump(
                a * h.step(0.4, 0.15) * 0.16
                + skin.step(0.0, 0.12) * h.step(0.80, 0.40) * h.step(0.04, 0.34) * 0.8
                + n * (h.step(0.02, 0.3) * 0.45 + 0.05),
                m.val("relief", 0.03),
                0.7,
            ),
            glow=glow,
            power=p,
            coat=0.16,
        )
        return m

    def objects(s):
        s.land = Mesh("land", s.m_land)
        s.crust = Mesh("crust", s.m_crust)
        s.slab = Mesh("slab", s.m_slab)
        s.mantle = Mesh("mantle", s.m_mantle)
        s.root = Mesh("root", s.m_root)
        s.wedge = Mesh("wedge", s.m_wedge)
        s.mud = Mesh("mud", s.m_mud)
        s.sea = Mesh("sea", s.m_sea)
        s.glass = Mesh("glass", s.m_glass).shadows(False)
        s.puffs = Mesh("puffs", s.m_puff)
        s.wet = Mesh("wet", s.m_drop).shadows(False)
        s.crumbs = Mesh("crumbs", s.m_crumb).shadows(False)
        s.ghost = Mesh("ghost", s.m_ghost).shadows(False)
        s.melt = [Mesh("melt%d" % i, m) for i, m in enumerate(s.m_melt)]
        s.m_rise, s.m_boil = [s.magma(dict(name=n, color=(0.36, 0.32, 0.26))) for n in ("rise", "boil")]
        s.rise, s.boil = Mesh("rise", s.m_rise), Mesh("boil", s.m_boil)
        s.rng = np.random.default_rng(3)

    def lights(s):
        kit.sun("key", 3.6, (-0.62, -0.62, 0.60), (1.0, 0.93, 0.82), 0.06)
        kit.sun("fill", 0.55, (0.75, -0.8, 0.25), (0.62, 0.78, 1.0), 0.6)
        s.world = kit.world((0.42, 0.58, 0.78), 0.22)
        s.glows = [kit.point("glow%d" % i, 0, (0, -3, 0), (1, 0.30, 0.06), 0.5) for i in range(5)]

    # ---------- one picture
    def frame(s, t):
        cx, cz, width, turn, high, behind = view(t)
        s.st = st = State(t, width)
        beat = t
        now = st.now
        km = width
        bpy.context.scene.cycles.transparent_max_bounces = (
            round(mix(64, 12, float(smooth(21, 24, t)))) if 15 < t < 24 else 12
        )  # the first smoke is thin: light passes many layers
        for m in (s.m_land, s.m_mantle, s.m_sea, s.m_glass, s.m_rise, s.m_boil, *s.m_melt):
            m.set(beat=beat)
        h = st.land()
        h0 = h[0]
        base = base_of(XS)
        hx = st.up(h)
        s.land.grid(np.stack([GX / 10, GY / 10, hx], -1))
        lift = st.lift(XS)
        rest_top = -h + lift[None]
        gran = np.zeros_like(h)
        if st.worn > 0.02:  # where the land has been cut down to the granites
            for b in ALL:
                if b["at"] < now:
                    continue
                yy = np.minimum(np.abs(GY - 3), 1e9) / (3.4 if b["heart"] else 5)
                wob = 6 * np.sin(GY * 0.13 + b["x"])
                d2 = (GX - b["x"] - wob) ** 2 / (b["r"] * 1.9) ** 2 + (
                    np.maximum(0, np.abs(GY - (20 if b["heart"] else 30)) - (16 if b["heart"] else 34)) / 9
                ) ** 2
                top = b["z"] - b["r"] * 1.1
                gran = np.maximum(gran, np.clip(1.25 - d2, 0, 1) * np.clip((rest_top - top + 2.6) / 2.6, 0, 1))
        fresh = st.ash
        lake = ((np.abs(NOW - 1.945) < 0.006) & (GX > 296) & (GX < 322)).astype("f4") * st.tilt
        s.land.attr(h=h, km=np.stack([GX, GY, GX * 0], -1), gran=gran, fresh=fresh, lake=lake)
        s.m_land.set(today=st.tilt, dead=float(np.clip((st.now - 385) / 85, 0, 1)))
        # the crust: from the land down to its base, with the rock's own coordinates
        i0 = int(np.searchsorted(XS, 99))
        x = XS[i0:]
        n = 90
        g = (np.linspace(0, 1, n) ** 1.7)[:, None]
        on = float(smooth(0, 1, gone(now, 217, 150)))
        wedge0 = mix(101, 146, on)
        back = (
            np.where(XS > wedge0, 42.6 * np.clip((XS - wedge0) / (212 - wedge0), 0, 1) ** mix(0.9, 1.15, on), -9)
            if st.dive > 0.02
            else XS * 0 - 9
        )
        base = np.where(XS < 215, np.maximum(base, back + 1.2), base)
        top, bot = hx[0, i0:], -base[i0:] / 10
        z = top[None] * (1 - g) + bot[None] * g
        dep = -h0[i0:][None] * (1 - g) + base[i0:][None] * g
        rz = dep + lift[i0:][None]
        near = np.minimum(1, g * 40) * 0.06
        yy = np.full_like(z, FRONT / 10 - 0.02) - near * 0.5
        s.crust.grid(np.stack([np.repeat(x[None], n, 0) / 10, yy, z], -1), flip=True)
        glow = np.zeros_like(z)
        X = np.repeat(x[None], n, 0)
        for b in ALL:
            if t <= b["t"]:
                continue
            k = heat_of(b, t) * come(b, t)
            if k > 0.02:
                d = np.hypot(X - b["x"], rz - b["z"]) / (b["r"] * 1.35)
                glow += np.clip(k, 0, 1) * np.exp(-np.maximum(d - 0.55, 0) ** 2 * 3.2) * 0.5
        fault = np.zeros_like(z)
        if st.tilt > 0.02:
            for off, a in ((0.3, 1), (6.5, 0.7), (13, 0.5)):
                fault = np.maximum(fault, a * st.tilt * np.exp(-(((X - (CREST + off + dep * 0.36)) / 0.32) ** 2)) * (dep < 24))
        s.crust.attr(rest=np.stack([X, X * 0, rz], -1), glow=np.clip(glow, 0, 1.1), fault=fault)
        s.m_crust.set(relief=mix(0.075, 0.035, st.close))
        # the plate
        end = mix(50, 330, st.dive)
        D = np.concatenate([np.linspace(0, 11, 26, endpoint=False), np.linspace(11, 52, 30)])
        n = 230
        k = np.linspace(0, 1, n)[None]
        tipl = end + D[:, None] * mix(0.95, 0.35, float(smooth(0, 0.3, st.dive)))
        LL = -150 + (tipl + 150) * k
        DD = np.repeat(D[:, None], n, 1)
        px, pz = st.plate(LL, DD)
        tip = np.clip((tipl - LL) / 26, 0, 1)
        edge = np.minimum(np.minimum(DD, 52 - DD) / 5.5, tip * 1.5)
        round_ = np.sqrt(np.clip(1 - (1 - np.clip(edge, 0, 1)) ** 2, 0, 1))
        thin = np.sqrt(np.clip(tip * 1.6, 0, 1))
        mid = 26
        pz2 = pz
        fade = np.clip((158 - pz) / 16, 0, 1) * (1 - 0.0)
        s.slab.grid(
            np.stack([px / 10, FRONT / 10 - 0.05 - mix(0.05, 0.20, float(smooth(0, 0.25, st.dive))) * round_, -pz2 / 10], -1),
            flip=True,
        )
        left = 1 - gone(now, 52, 30)
        slide = end - 50 + 4.2 * max(0.0, t - at("plate", 0.32))
        still = 1 - 0.85 * float(
            smooth(at("plate", 0.02), at("plate", 0.08), t) * (1 - smooth(at("plate", 0.27), at("plate", 0.36), t))
        )
        s.m_slab.set(slide=slide, still=still, still2=still)
        s.slab.attr(
            l=LL,
            d=DD,
            fade=fade * left * np.clip((tipl - LL) / 1.2, 0, 1),
            heat=np.clip((pz - 70) / 90, 0, 1) * np.clip(1 - np.minimum(DD, 52 - DD) / 14, 0, 1),
        )
        s.slab.show(left > 0.01)
        # the mantle behind it
        mx, mz = np.meshgrid(np.linspace(-20, 422, 160), np.linspace(0, 170, 70))
        lx, lz = st.plate(np.linspace(0, end, 200), 0.0)
        lz = lz + (1 - left) * 300
        zs = np.interp(mx, lx, lz, left=0, right=lz[-1] + 400)
        above = np.clip((zs - mz) / 40, 0, 1) * np.clip((mx - 178) / 40, 0, 1) * np.clip((322 - mx) / 50, 0, 1)
        hot = st.fire * np.exp(-(((mz - 96 - (262 - mx) * 0.1) / 26) ** 2) - ((mx - 258) / 34) ** 2) * above
        s.mantle.grid(np.stack([mx / 10, np.full_like(mx, 0.28), -mz / 10], -1), flip=True)
        s.mantle.attr(
            km=np.stack([mx, mx * 0, mz], -1),
            hot=hot,
            fade=np.clip((164 - mz) / 20, 0, 1) * np.clip((mx + 14) / 10, 0, 1) * np.clip((416 - mx) / 10, 0, 1),
        )
        s.m_mantle.set(flow=slide * 0.12)
        # the root of the continent. It never hangs out below the plate
        west = mix(150, 286, float(smooth(0, 0.5, st.dive)))
        rx = np.linspace(west, 420, 90)
        t0 = np.maximum(base_of(rx) - 3, 0)
        low = np.maximum(
            t0,
            mix(
                np.minimum(57, 52 + (rx - west) * 0.06),
                41 + 56 * np.clip((rx - west - 2) / 46, 0, 1) ** 0.55,
                float(smooth(0, 0.5, st.dive)),
            ),
        )
        low = np.maximum(t0, np.minimum(low, np.interp(rx, lx, lz, right=999) + 8))
        g2 = np.linspace(0, 1, 24)[:, None]
        rz_ = t0[None] * (1 - g2) + low[None] * g2
        RX = np.repeat(rx[None], 24, 0)
        s.root.grid(
            np.stack([RX / 10, FRONT / 10 + 0.02 - 0.12 * np.sqrt(np.clip(1 - g2**6, 0, 1)) * np.ones_like(RX), -rz_ / 10], -1),
            flip=True,
        )
        s.root.attr(km=np.stack([RX, RX * 0, rz_], -1), fade=np.ones_like(RX))
        # slices scraped off against the continent
        wx = np.linspace(TRENCH + 1, 211, 200)
        zs = np.interp(wx, lx, lz, right=-9) + 1.6
        topz = np.interp(wx, XS, -hx[0] * 10)
        back = np.maximum(topz, np.interp(wx, XS, back))
        botz = np.maximum(back, np.minimum(zs, 44.5 + 0 * wx))
        g3 = np.linspace(0, 1, 30)[:, None]
        wz = back[None] * (1 - g3) + botz[None] * g3
        WX = np.repeat(wx[None], 30, 0)
        thick = np.clip((botz - back) / 1.2, 0, 1)[None] * np.ones_like(WX)
        s.wedge.grid(np.stack([WX / 10, FRONT / 10 - 0.10 - 0.02 * thick, -wz / 10], -1), flip=True)
        s.wedge.attr(km=np.stack([WX, WX * 0, wz], -1))
        s.wedge.show(st.dive > 0.02)
        s.mud_layers(st, h0, hx, lx, lz)
        # the sea
        i1 = int(np.searchsorted(XS, 172))
        show = km > 60 and st.tilt < 0.5
        s.sea.show(show)
        s.glass.show(show)
        if show:
            sx = XS[:i1]
            SX, SY = GX[:, :i1], GY[:, :i1]
            s.sea.grid(np.stack([SX / 10, SY / 10, SX * 0 + 0.001], -1))
            s.sea.attr(km=np.stack([SX, SY, SX * 0], -1), deep=-h[:, :i1])
            s.m_sea.set(
                ripple=mix(0.22, 0.9, st_close := 1 - float(smooth(math.log(90), math.log(300), math.log(km)))),
                chop=mix(0.03, 0.055, st_close),
            )
            g4 = np.linspace(0, 1, 14)[:, None]
            bz = np.minimum(0, hx[0, :i1])
            SX2 = np.repeat(sx[None], 14, 0)
            s.glass.grid(np.stack([SX2 / 10, np.full_like(SX2, FRONT / 10 - 0.004), bz[None] * g4], -1), flip=True)
            s.glass.attr(km=np.stack([SX2, SX2 * 0, -bz[None] * g4 * 10], -1), down=-bz[None] * g4 / 1.0)
        s.sinking(st, t, h0)
        s.melting(st, t, hx, cx, -cz)
        s.smoke(st, t, h, hx)
        s.ghosts(st, h, hx)
        # camera
        el, az = math.radians(high), math.radians(turn)
        dist = width * 1.42
        look = (cx / 10, (FRONT + behind) / 10, cz / 10)
        eye = (
            look[0] + dist / 10 * math.sin(az) * math.cos(el),
            look[1] - dist / 10 * math.cos(az) * math.cos(el),
            look[2] + dist / 10 * math.sin(el),
        )
        s.cam.aim(eye, look, width / 10)
        s.cam.c.clip_start = dist / 10 * 0.05
        return st

    def mud_layers(s, st, h0, hx, lx, lz):
        """Sand, mud, and lime on the old sea floor, before the plate starts to sink."""
        on = 1 - gone(st.now, 216, 200)
        s.mud.show(on > 0.01)
        if on <= 0.01:
            return
        grow = float(np.clip((500 - st.now) / 270, 0, 1))
        mx = np.linspace(60, 206, 300)
        pile = (9.5 * np.exp(-(((mx - 143) / 34) ** 2)) * smooth(60, 100, mx) + 0.6) * smooth(205, 158, mx)
        now = pile * (0.10 + 0.90 * grow)
        topd = np.interp(mx, XS, -hx[0] * 10)
        n = 40
        g = np.linspace(0, 1, n)[:, None]
        z = topd[None] + now[None] * g
        X = np.repeat(mx[None], n, 0)
        s.mud.grid(
            np.stack(
                [
                    X / 10,
                    np.full_like(X, FRONT / 10 - 0.06)
                    - 0.035 * np.sin(np.pi * np.clip(g * 1.0, 0, 1)) ** 0.4 * np.clip(now[None] / 1.5, 0, 1),
                    -z / 10,
                ],
                -1,
            ),
            flip=True,
        )
        s.mud.attr(
            km=np.stack([X, X * 0, z], -1),
            up=(1 - g) * now[None] * 1.25,
            on=np.clip(now[None] / 0.5, 0, 1) * np.ones_like(X) * on,
        )
        s.m_mud.set(cooked=float(smooth(300, 215, st.now)))

    def sinking(s, st, t, h0):
        """Crumbs that sink through the water."""
        on = t < 10.5
        s.crumbs.show(on)
        if not on:
            return
        r = np.random.default_rng(12)
        n = 420
        x = r.uniform(92, 164, n)
        d = np.interp(x, XS, np.maximum(0, -h0)) * WET
        k = (r.random(n) + t * r.uniform(0.05, 0.11, n)) % 1
        ok = d > 0.3
        c = np.stack(
            [(x + 0.5 * np.sin(k * 6 + x)) / 10, np.full(n, FRONT / 10 - 0.03) - r.uniform(0, 0.05, n), -d * k / 10], -1
        )[ok]
        v, f, own = kit.copies(
            kit.ball(1), c, (r.uniform(0.05, 0.13, n) / 10 * np.sin(np.pi * np.clip(k, 0, 1)) ** 0.3 * 1.0)[ok]
        )
        s.crumbs.faces(v, f)
        s.crumbs.attr(soot=r.random(n)[ok][own])

    def melting(s, st, t, hx, cx_, cz_):
        """All molten rock: the granites as they arrive and cool, the slow boil in the chamber, and the lava lamp in the mantle.
        Every drop keeps the place it was born with, so that nothing jumps from one picture to the next."""
        now, km = st.now, st.width
        near, far = st.close, 1 - st.close
        lift = lambda x: float(st.lift(x))
        front = FRONT - 0.3
        wob = lambda i, w: math.sin(t * w + i * 2.4)
        cx, cz, heat = hot_spot(t)
        START, STOP = moment(204), moment(85.3)
        fed = 1 - gone(now, 85.6, 83.4)
        # once the range tilts, the land is drawn far too high. The granites follow it, so that they still reach the surface
        high = np.convolve(np.pad(st.land()[0], 8, "edge"), np.ones(17) / 17, "valid")
        floor = base_of(XS)
        more = float(smooth(0, 0.3, st.tilt)) * np.maximum(0, high) * (st.tall - 1) / (floor + high)
        raised = lambda x: (np.interp(x, XS, more), np.interp(x, XS, more * floor))
        kinds = [[] for _ in GRANITES]
        boil = []
        q = []  # boil: in front of the hottest granite. q: everything else, as (x, z, half width, half height, heat)
        # --- the granites
        for i, b in enumerate(ALL):
            if t <= b["t"]:
                continue
            age = b["at"] - now
            here = float(smooth(0, COME * 1.25, t - b["t"]))
            hot = heat_of(b, t)
            stir = min(1, max(0, hot - 0.2)) * 0.34
            push = mix(0.3, 1, min(1, age / max(0.4, b["at"] - 85)) ** 0.75) if b["heart"] else 1
            x, z = (
                (HEART[0] + b["rx"] * push * math.cos(b["a"]), HEART[1] + b["rz"] * push * math.sin(b["a"]))
                if b["heart"]
                else (b["x"], b["z"])
            )
            x += stir * math.sin(t * 0.9 + i * 2.1)
            z += 6.0 * (1 - here) + stir * math.cos(t * 0.8 + i * 1.7) - lift(x)
            m1, m2 = raised(x)
            z = float(z * (1 + m1) - m2)
            R = b["r"] * (0.12 + 0.88 * here) * min(1, here * 6) * (1 + 0.06 * min(1, hot) * math.sin(t * 1.6 + i)) * REACH
            if R < 0.3:
                continue
            bulge = 0.15 + 0.66 * float(smooth(0.05, 0.9, hot)) + 0.035 * b["kind"]
            parts = [(0, 0, 0.92, 1.0, 0.92)] + [
                (0.36 * math.cos(w), 0.32 * math.sin(w), 0.60 + 0.10 * math.sin(w * 3), 0.72, 0.56 + 0.10 * math.cos(w * 2))
                for w in (i * 1.7, i * 1.7 + 2.1, i * 1.7 + 4.2)
            ]
            core = float(smooth(0.30, 0.70, hot)) * near
            for a, c, r1, r2, r3 in parts:
                kinds[b["kind"]].append((x + R * a, front, z + R * c, R * r1, R * bulge * r2, R * r3, hot))
                if core > 0.15:
                    boil.append(
                        (
                            x + R * a,
                            front - 0.35,
                            z + R * c,
                            R * r1 * 0.92 * core,
                            R * bulge * r2 * core,
                            R * r3 * 0.92 * core,
                            hot + 0.06,
                        )
                    )

        # --- one drop of the lava lamp: it swells out of the pool below, stretches, tears off, climbs, and joins the pool above
        def drop(k, i, x0, z0, x1, z1, R, h0, h1, tail=3, lean=1.4):
            go = float(smooth(0.10, 1.0, k)) * 0.55 + 0.45 * max(0, (k - 0.10) / 0.90)
            x = mix(x0, x1, go) + lean * math.sin(k * 7 + i * 1.9) * math.sin(math.pi * k)
            z = mix(z0, z1, go)
            r_ = R * float(smooth(-0.05, 0.20, k)) * (1 - 0.25 * k)
            pulse = 1 + 0.13 * math.sin(t * 2.1 + i * 1.7)
            o = [(x, z, r_ * 0.96 / pulse, r_ * 1.05 * pulse, mix(h0, h1, k))]
            back = z - z0
            out = min(1.0, abs(back) / (R * 4.2))
            neck = max(0.0, 1 - max(0, k - 0.16) / 0.22)
            for j in range(1, tail + 1):  # the tail: long and thin while it still hangs on, then drawn in
                u = j / tail
                zz = z + mix(R * (0.75 + 0.85 * j), abs(back) * u, neck) * min(1, out * 1.2)
                rr = r_ * mix(mix(0.62, 0.34, u), 0.40 + 0.25 * abs(u - 0.5), neck) * (1 - 0.8 * float(smooth(0.45, 0.75, k)) * u)
                o.append((x + 0.10 * R * math.sin(k * 9 + j * 1.3 + i), zz, rr, rr * 1.5, mix(h0, h1, k) - 0.05 * j))
            return o

        def cycle(speed, phase):
            k = (t * speed + phase) % 1
            return k, t - k / speed  # how far a drop is on its way, and when it was born

        # --- the wide view: melt above the plate, large drops in the mantle, a pool under the crust, smaller drops in the crust
        melt, pond = gone(now, 202, 188) * fed, float(smooth(0, 1, gone(now, 185, 172))) * fed
        if melt > 0.01:  # it begins as scattered beads near the plate, where the water arrives, and they run together
            loose = 1 - float(smooth(0.55, 1, melt))
            for i in range(9):
                m = (
                    mix(3.0, 6.6, far)
                    * float(smooth(0, 1, melt * 1.75 - 0.75 * i / 8))
                    * mix(1, 0.45 + 1.05 * ((i * 0.618 + 0.3) % 1), loose)
                )
                if m > 0.15:
                    q.append(
                        (
                            238 + 4.25 * i + 1.5 * wob(i, 0.5) + loose * 2.4 * math.sin(i * 2.4),
                            97 + 2.125 * i + 1.6 * wob(i + 3, 0.43) + loose * 4.6 * math.cos(i * 2.2),
                            m * (0.95 + 0.25 * wob(i, 0.8)),
                            m * (0.62 + 0.14 * wob(i + 1, 0.7)),
                            0.78,
                        )
                    )
            for i in range(16):
                u = (i * 0.618) % 1
                m = mix(0.5, 1.5, far) * (0.5 + 0.8 * ((i * 0.382) % 1)) * loose * float(smooth(0, 1, melt * 2.2 - 1.1 * u))
                if m > 0.15:
                    q.append((236 + 40 * u + 1.2 * wob(i, 0.9), 91 + 20 * u + 8.5 * math.sin(i * 2.7), m, m * 1.1, 0.74))
            for i, (t0, x0) in enumerate(
                ((13.2, 246), (13.65, 257), (14.1, 249), (14.6, 264), (15.05, 254))
            ):  # the first small drops, faster than the large ones after them
                k = (t - t0) / 2.5
                if 0 < k < 1:
                    q += drop(
                        k,
                        i + 11,
                        x0,
                        97 + (x0 - 238) * 0.5,
                        243 + ((i * 11.7) % 27),
                        45.5,
                        mix(1.6, 3.5, far) * (0.8 + 0.4 * ((i * 0.618) % 1)),
                        0.80,
                        0.98,
                    )
            for i in range(7):
                k, born = cycle(0.098 * (1 + 0.10 * (i % 3)), i / 7 + 0.06 * (i % 2))
                x0 = 243 + ((i * 11.3) % 24)
                if START < born < STOP:
                    q += drop(
                        k,
                        i,
                        x0,
                        97 + (x0 - 238) * 0.5,
                        240 + ((i * 9.1) % 30),
                        45,
                        mix(3.3, 8.4, far) * (0.72 + 0.42 * ((i * 0.618) % 1)),
                        0.80,
                        0.98,
                    )
            m = mix(2.2, 4.4, far) * pond
            for i in range(10):
                e = math.sin(math.pi * (i + 0.6) / 10.2)
                q.append(
                    (
                        236 + 4.44 * i + 1.2 * wob(i, 0.6),
                        45.4 + 0.9 * wob(i * 2, 0.5),
                        m * 1.55 * (0.65 + 0.35 * e),
                        m * (0.45 + 0.30 * e + 0.10 * wob(i, 0.9)),
                        0.93,
                    )
                )
            for j, (_, v) in enumerate(CUT):
                on = min(1, st.grown(v) * 2.2) * (1 - gone(now, v[5] + 1, v[5] - 2))
                for i in range(4):
                    k, born = cycle(0.115, i / 4 + j * 0.37)
                    if on > 0.05 and START + 3.4 < born < STOP:
                        q += drop(
                            k,
                            i + 5 * j,
                            mix(256, v[0], 0.35) + 3 * math.sin(i * 2 + j),
                            44,
                            v[0] + 0.8 * math.sin(i * 3.0),
                            11.5,
                            mix(1.7, 4.3, far) * on * (0.75 + 0.35 * ((i * 0.618 + j * 0.3) % 1)),
                            0.93,
                            1.0,
                            2,
                            1.0,
                        )
        # --- under each volcano on the cut: a pocket of magma, and a feeder with bulges that travel up to the crater
        for j, (_, v) in enumerate(CUT):
            start = min(1, st.grown(v) * 1.8)
            end = 1 - (gone(now, v[5] + 1.5, v[5] - 2.5) if j == 0 else gone(now, v[5] + 0.5, v[5] - 1.5))
            on = max(0, start - 0.2) / 0.8 * end * st.fire * fed
            vx = v[0]
            dike = mix(0.27, 0.92, far) * min(1, on * 1.6)
            if dike < 0.13:
                continue
            # it climbs to the crater while the volcano is young. When the volcano dies, it cools, and the first one drains back
            climb = float(smooth(0.25, 0.9, start) if far > 0.5 else smooth(0.68, 1, start))
            warm = 1.0 if start < 1 else float(smooth(0.25, 0.6, on))
            climb, warm = (
                (min(climb, float(smooth(0.15, 0.95, end))), min(1, 0.25 + float(smooth(0.1, 0.6, end))))
                if j == 0 and end < 1
                else (climb, warm)
            )
            top = float(np.interp(vx, XS, -hx[0] * 10)) + mix(0.2, 0.5, far)
            away = max(1 - float(smooth(0.08, 0.30, heat)), float(smooth(4, 9, abs(cx - vx))))
            R0 = mix(2.1 * away, 5.6, far) * on
            if R0 > 0.3:
                q += [
                    (
                        vx + (i - 2) * R0 * 0.55 + 0.4 * wob(i + j, 0.8),
                        9.8 + 0.5 * wob(i * 2 + j, 0.7),
                        R0 * (0.62 - 0.10 * abs(i - 2)),
                        R0 * (0.46 - 0.07 * abs(i - 2) + 0.05 * wob(i, 1.1)),
                        mix(0.86, 1.0, far),
                    )
                    for i in range(5)
                ]
            tie = float(smooth(0.5, 0.9, near) * smooth(11, 7, abs(cx - vx)) * smooth(0.05, 0.25, heat))
            x0 = mix(vx, cx, tie)
            z0 = mix(9.0, cz - lift(cx) - 1.5, tie)
            n = min(220, int(max(1.0, z0 - top if climb == 1 else climb * math.hypot(z0 - top, x0 - vx)) / (dike * 0.80)) + 2)
            for i in range(n if climb > 0.05 else 0):
                u = climb * i / (n - 1)
                bul = math.sin((u * mix(3.1, 2.6, far) - t * 0.55) * 2 * math.pi + 1.1 * math.sin(u * 9 + j)) * 0.5 + 0.5
                rr = dike * (0.78 + 0.62 * bul**3) * (1 - 0.25 * u)
                q.append(
                    (
                        mix(x0, vx, float(smooth(0, 0.9, u)))
                        + mix(0.16, 0.35, far) * math.sin(u * 13 + j) * math.sin(math.pi * u),
                        mix(z0, top, u),
                        rr,
                        rr * 1.25,
                        (1.02 - 0.05 * u) * warm,
                    )
                )
        # --- near by: drops rise in the middle of the chamber, turn over, and sink at the sides. Fresh magma comes from below
        if near > 0.03:
            for i in range(15):
                sp = 0.062 * (1 + (i % 3) * 0.16)
                k, born = cycle(sp, i / 15)
                x, z, h = hot_spot(born + 0.35 / sp)
                side = 1 if i % 2 else -1
                up = math.sin(k * math.pi)
                turn = float(smooth(0.40, 0.95, k))
                R = (
                    (0.95 + 0.95 * ((i * 0.618) % 1))
                    * near
                    * float(smooth(0.05, 0.5, h)) ** 0.5
                    * float(smooth(0, 0.12, k) * smooth(1, 0.86, k))
                    * REACH
                    * float(smooth(0.12, 0.55, warmth(x, z, t)))
                )
                if R > 0.5 and i / 15 < 0.1 + h * 0.75:
                    boil.append(
                        (
                            x + side * (0.3 + (1.2 + 3.0 * h) * turn) + 0.6 * math.sin(born * 3 + k * 6 + i),
                            front - 1.0 - 0.5 * up,
                            z + (1.4 + 1.6 * h) - (3.0 + 3.0 * h) * up - lift(x),
                            R,
                            R,
                            R * (1.25 - 0.25 * float(smooth(0.3, 0.5, k))),
                            mix(1.12, 0.60, turn),
                        )
                    )
            for i in range(6):
                k, born = cycle(0.088, i / 6)
                x, z, h = hot_spot(born + 0.85 / 0.088)
                R = 1.45 * near * float(smooth(0.03, 0.30, h)) ** 0.5 * (0.75 + 0.5 * ((i * 0.618) % 1))
                if R > 0.35 and moment(130) < born < STOP - 4:
                    boil += [
                        (a, front - 1.4, c, r1 * REACH, r1 * REACH * 0.9, r2 * REACH, hh)
                        for a, c, r1, r2, hh in drop(
                            k,
                            i,
                            x + 2.4 * math.sin(i * 2.2),
                            27,
                            x + 0.8 * math.sin(i * 1.7),
                            z + 1.6 - lift(x),
                            R,
                            0.98,
                            1.06,
                            3,
                            0.8,
                        )
                        if r1 > 0.12
                    ]
        # --- the skins around all of these
        c = float(np.clip(km / 330, 0.14, 0.5))
        roof = lambda x, y: np.minimum(y, np.interp(x, XS, hx[0]) - 0.004)
        for i, (m, k_) in enumerate(zip(s.melt, kinds)):
            o = drops_mesh(k_, c) if k_ else None
            m.show(o is not None)
            if o:
                v, f, hh = o
                m1, m2 = raised(v[:, 0])
                a, b, w = (
                    v[:, 0],
                    (v[:, 2] + m2) / (1 + m1) + st.lift(v[:, 0]),
                    np.clip(1.05 - hh * 1.2, 0.12, 1),
                )  # cold rock has ragged edges
                v = v + np.stack(
                    [
                        w
                        * (
                            0.30 * np.sin(b * 1.15 + a * 0.6 + i)
                            + 0.17 * np.sin(b * 2.7 - a * 1.3)
                            + 0.08 * np.sin(b * 6.1 + a * 3.7)
                        ),
                        a * 0,
                        w
                        * (
                            0.30 * np.sin(a * 1.25 - b * 0.5 + i * 2)
                            + 0.17 * np.sin(a * 2.9 + b * 1.1)
                            + 0.08 * np.sin(a * 6.7 - b * 2.9)
                        ),
                    ],
                    -1,
                )
                m.faces(np.stack([v[:, 0] / 10, v[:, 1] / 10 - 0.012 * i, roof(v[:, 0], -v[:, 2] / 10)], -1), f)
                m.attr(heat=hh, own=np.stack([v[:, 0], v[:, 1], b], -1))
                s.m_melt[i].set(relief=mix(0.05, 0.02, near))
        o = drops_mesh(boil, c) if boil else None
        s.boil.show(o is not None)
        if o:
            v, f, hh = o
            s.boil.faces(np.stack([v[:, 0] / 10, v[:, 1] / 10 - 0.10, roof(v[:, 0], -v[:, 2] / 10)], -1), f)
            s.boil.attr(heat=hh, own=np.stack([v[:, 0], v[:, 1], v[:, 2] + st.lift(v[:, 0])], -1))
        q = [
            (x, front - 0.8, z, r1 * REACH, min(r1, r2) * REACH * 0.95, r2 * REACH, hh)
            for x, z, r1, r2, hh in q
            if min(r1, r2) > 0.06
        ]
        x0, x1, z0, z1 = cx_ - km * 0.62, cx_ + km * 0.55, cz_ - km * 0.42, cz_ + km * 0.42
        q = [
            w for w in q if x0 < w[0] + w[3] and w[0] - w[3] < x1 and z0 < w[2] + w[5] and w[2] - w[5] < z1
        ]  # only what the camera sees
        o = drops_mesh(q, float(np.clip(km / 560, 0.085, 0.62))) if q else None
        s.rise.show(o is not None)
        if o:
            v, f, hh = o
            s.rise.faces(v * (0.1, 0.1, -0.1), f)
            s.rise.attr(heat=hh, own=v)
        on = pond * far
        beat = t
        # light that the magma throws on the rock around it
        spots = [(min(1, heat * 1.3) * near, cx, cz - lift(cx), 7.0)]
        if on > 0.02:
            spots += [(on * 0.55, 256, 92, 26.0), (on * 0.35, 250, 50, 20.0), (on * 0.30, 246, 20, 14.0)]
        for l, sp in zip(s.glows, spots + [(0, 250, 10, 5)] * 5):
            l.data.energy = sp[0] * sp[3] ** 2 * 0.9
            l.location = (sp[1] / 10, FRONT / 10 - sp[3] * 0.085, -sp[2] / 10)
            l.data.shadow_soft_size = sp[3] * 0.02
        # water that leaves the plate
        wet = gone(now, 208, 188) * (1 - st.flat) ** 3 * far
        s.wet.show(wet > 0.02)
        if wet > 0.02:
            n = 210
            r = np.random.default_rng(21)
            u = (beat * 0.070 + r.random(n)) % 1
            along = 108 + r.random(n) * 86
            px, pz = st.plate(along, 0.0)
            c = np.stack(
                [(px + 9 * u + 1.2 * np.sin(u * 9 + px)) / 10, np.full(n, -0.36) - r.random(n) * 0.1, -(pz - 25 * u) / 10], -1
            )
            rad = (
                wet
                * np.clip((mix(50, 330, st.dive) - 14 - along) / 12, 0, 1)
                * np.clip((pz - 25 * u - 44) / 6, 0, 1)
                * (0.34 + 0.50 * r.random(n))
                * np.sin(np.pi * u) ** 0.5
                * float(np.clip(km / 170, 0.55, 1.5))
                / 10
            )
            v, f, own = kit.copies(s.pea, c, rad)
            s.wet.faces(v, f)

    def smoke(s, st, t, h, hx):
        P = []
        big_ = st.close
        for q, v in enumerate(VOLCANOES):
            x, y, rad, z, a, b = v
            up = st.grown(v)
            on = gone(st.now, a - 4, a - 16) * (1 - gone(st.now, b + 1.5, b - 1.5)) * min(1, up * 1.5)
            head = 9.0
            if a > 150:
                on *= float(smooth(0.70, 1, up * 1.8))
                head = (t - moment(a - 10)) * 0.55  # it starts when the magma reaches the crater, and climbs
            if on < 0.01:
                continue
            j, i = int(np.argmin(np.abs(YS - max(y, 0)))), int(np.argmin(np.abs(XS - x)))
            z0 = hx[max(0, j - 2) : j + 3, i - 3 : i + 4].max() * 10
            size = mix(3.0, 1.25, big_)
            n = 17
            r = np.random.default_rng(q)
            for k in range(n):
                u = (t * (0.055 + 0.012 * (q % 3)) + k / n + q * 0.23) % 1
                w = r.random(3)
                grow = size * (0.30 + 1.35 * u**0.8)
                f = float(smooth(0, 0.06, u) * smooth(head, head - 0.25, u)) * (1 - u) ** 1.25 * on
                P.append(
                    (
                        x + size * (u * 4.6 + 0.45 * math.sin(k * 2.4 + u * 5)),
                        y + size * (0.5 * math.sin(k * 1.7) * (0.3 + u)) + 1.2 * u,
                        z0 + size * (0.15 + u**0.75 * 5.2),
                        grow,
                        f,
                        (1 - u) * 0.55,
                        max(0, 1 - u * 13) * on * 0.30,
                        k + q * 20,
                    )
                )
        s.puffs.show(bool(P))
        if not P:
            return
        P = np.array(P, "f4")
        v, f, own = kit.copies(s.puffball, P[:, :3] / 10, P[:, 3] / 10)
        b = np.tile(s.puffball[0], (len(P), 1))
        w = P[own, 7]
        wob = 1 + 0.16 * np.sin(b[:, 0] * 4 + w) * np.sin(b[:, 1] * 5 + w * 2) + 0.10 * np.sin(b[:, 2] * 9 + w)
        v = P[own, :3] / 10 + (v - P[own, :3] / 10) * wob[:, None]
        s.puffs.faces(v, f)
        s.puffs.attr(own=b + w[:, None] * 3.1 + np.array([0, 0, -t * 0.12]), dens=P[own, 4] * 0.85, soot=P[own, 5], lit=P[own, 6])

    def ghosts(s, st, h, hx):
        on = float(smooth(0.05, 0.25, st.worn)) * (1 - gone(st.now, 22, 10))
        s.ghost.show(on > 0.02)
        if on <= 0.02:
            return
        old = WORN[0]
        i0, i1 = int(np.searchsorted(XS, 196)), int(np.searchsorted(XS, 300))
        j1 = int(np.searchsorted(YS, 40))
        X, Y = GX[:j1, i0:i1], GY[:j1, i0:i1]
        z = (old[:j1, i0:i1] * st.tall + st.removed * 0.75) / 10
        s.ghost.grid(np.stack([X / 10, Y / 10, np.maximum(z, hx[:j1, i0:i1] + 0.01)], -1))
        s.ghost.attr(
            front=(np.arange(j1)[:, None] < 2) * np.ones_like(X),
            edge=np.clip((X - 200) / 14, 0, 1) * np.clip((296 - X) / 14, 0, 1) * np.clip((38 - Y) / 14, 0, 1),
        )
        s.m_ghost.set(on=on)


if __name__ == "__main__":
    out, W, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    os.makedirs(out, exist_ok=True)
    T = []
    for a in sys.argv[4:]:
        T += list(np.arange(*[float(v) for v in a.split(":")])) if ":" in a else [float(a)]
    w = Slice()
    kit.setup(W, round(W * 9 / 16), spp)
    for t in T:
        a = time.time()
        st = w.frame(t)
        b = time.time()
        kit.picture(f"{out}/{t:07.3f}.exr")
        print(f"{t:.2f} s  {st.now:.1f} Ma  build {b - a:.1f}  render {time.time() - b:.1f}", flush=True)
