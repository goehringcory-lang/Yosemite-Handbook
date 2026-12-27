"""Yosemite Valley in Blender, cut open like a cake: river canyon, glaciers, lake, and today.
python valley.py OUT_FOLDER WIDTH SAMPLES SECOND [SECOND ...]   or   FROM:TO:STEP      One unit = 100 m."""

import math, os, sys, time
import numpy as np
import bpy
import kit
from kit import Mat, Mesh, S
from story import *

V = np.load("data/valley.npz")
XS, ZS = V["xs"].astype("f8"), V["zs"].astype("f8")
L = {k: V[k] for k in ("now", "upland", "canyon", "rock", "last", "gap", "small", "knob", "river", "creek", "nd")}
RGB = V["rgb"]
# one line of the grid stood twice, and showed as a thin white line on the land
for _k in (0, 1):
    _a = [ZS, XS][_k]
    _on = np.r_[True, np.diff(_a) > 1e-6]
    L = {k: np.compress(_on, a, axis=_k) for k, a in L.items()}
    RGB = np.compress(_on, RGB, axis=_k)
    ZS, XS = (ZS[_on], XS) if _k == 0 else (ZS, XS[_on])
P = lambda x, z, h: np.stack(np.broadcast_arrays(np.asarray(x) * 10.0, -np.asarray(z) * 10.0, np.asarray(h) / 100.0), -1)
ice, day = (lambda k: at("ice", k)), (lambda k: at("today", k))


def summits():
    """Bare rock only wears down, so no summit may stand lower in an older landscape than today. Half Dome, Clouds Rest, and
    Mount Starr King rise as hills from the first uplands, and keep their height while the canyon is cut beside them."""
    from scipy.ndimage import gaussian_filter as soft, grey_dilation, label, map_coordinates, maximum

    c = 0.02
    x, z = np.arange(29, 42, c), np.arange(43, 58, c)
    jj, ii = np.meshgrid(np.interp(z, ZS, np.arange(len(ZS))), np.interp(x, XS, np.arange(len(XS))), indexing="ij")
    now, up, ca = [map_coordinates(L[k], [jj, ii], order=1) for k in ("now", "upland", "canyon")]
    grow = lambda a, r: grey_dilation(a, footprint=np.hypot(*np.mgrid[-r : r + 1, -r : r + 1]) <= r)
    near = smooth(30.0, 31.0, x) * smooth(41.9, 40.6, x) * (smooth(43.5, 44.5, z) * smooth(57.5, 56.5, z))[:, None]
    hill = np.maximum(0, soft(now, 1.2) - soft(up, 3))
    hill[hill < 30] = 0
    one, n = label(hill > 0)
    high = np.r_[0, maximum(hill, one, np.arange(1, n + 1))]
    hill *= high[one] > 150  # only the great summits
    foot = 0.62 * soft(grow(hill, 22), 15)
    top = soft(grow(hill, 6), 4)
    wide = 0.5 * (foot + top + np.sqrt((foot - top) ** 2 + 40.0**2) - 40.0)
    over = soft(grow(now, 2), 1.6)
    keep = smooth(20.0, 140.0, soft(grow(hill, 6), 5))
    jj, ii = np.meshgrid((ZS - z[0]) / c, (XS - x[0]) / c, indexing="ij")
    back = lambda a: map_coordinates(near * a, [jj, ii], order=1).astype("f4")
    L["upland"] = L["upland"] + back(np.maximum(0, wide))
    L["canyon"] = L["canyon"] + back(keep * np.maximum(0, over - ca))


summits()
DEEP = 2600.0  # m: how far down the cut face reaches


def even(z, v, over=0.16):
    """Even out the values along the cut (over: km), so that a step in the bed under the ice draws no edge in its color."""
    k = np.exp(-(((z[:, None] - z) / over) ** 2) / 2) * np.gradient(z)
    return (k @ v) / k.sum(1)


from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter

_swell = PchipInterpolator([-0.3, 0, 0.40, 1, 1.3], [0, 0, 0.54, 1, 1])


def glacier(a, b, c, d):
    """The size of one glacier, from 0 to 1. Its front comes down the Valley fast, passes the cut slowly, and melts back alike."""
    u = lambda p, q, t: float(np.clip((t - ice(p)) / (ice(q) - ice(p)), 0, 1))
    return lambda t: float(_swell(u(a, b, t)) * _swell(1 - u(c, d, t)))


GREAT, MIDDLE, LAST = glacier(0.01, 0.215, 0.255, 0.40), glacier(0.47, 0.59, 0.61, 0.71), glacier(0.71, 0.845, 0.87, 0.995)


def largest(x, z):
    """The top of the largest glacier in m, from published heights in feet: 7,000 at El Capitan, 7,900 at Glacier Point, 8,100 at
    Half Dome, which stood above the ice. The same heights as on the Ice page. The ice came in from the north, east, and south."""
    along = PchipInterpolator(
        [12, 14, 18, 21.5, 25.25, 28.5, 30.69, 34.23, 38, 44, 53],
        [1500, 2300, 4300, 5900, 7000, 7600, 7900, 8100, 8600, 9900, 11200],
    )
    beside = PchipInterpolator([31, 38, 44, 49, 53, 58, 66], [2200, 1200, 500, 0, 0, 300, 900])
    return 0.3048 * (along(np.clip(x, 12, 53)) + beside(z))


# Rubble on the largest glacier: long dark bands from the foot of Half Dome, from Clouds Rest, and from the south.
# Each one: its course (km east, km south), where it begins, half its width in km, how dark it is
RUBBLE = [
    (
        PchipInterpolator([20, 24, 28.45, 30, 31, 32, 33.2, 34.3], [51.0, 51.05, 51.1, 51.1, 51.07, 50.98, 50.78, 50.46]),
        34.3,
        0.075,
        1.15,
    ),
    (
        PchipInterpolator([20, 28.45, 30, 32, 33.5, 35, 36.3, 37.4], [50.6, 50.72, 50.74, 50.62, 50.22, 49.45, 48.75, 48.15]),
        37.4,
        0.045,
        0.9,
    ),
    (
        PchipInterpolator([20, 28.45, 30, 32, 34, 36, 38, 40], [51.4, 51.52, 51.54, 51.56, 51.66, 51.85, 52.0, 52.05]),
        40.0,
        0.04,
        0.8,
    ),
]


def state(t):
    """What the Valley looks like at one second. The same steps as in valley.js of the handbook."""
    s = lambda a, b: float(smooth(a, b, t))
    o = dict(
        carve=s(at("river", 0.03), at("river", 0.98)),
        dig=follow(
            [(ice(0.10), 0), (ice(0.29), 0.86), (ice(0.50), 0.86), (ice(0.62), 0.95), (ice(0.74), 0.95), (ice(0.88), 1)], t
        ),
        fill=s(ice(0.36), ice(0.47)),
        great=GREAT(t),
        middle=MIDDLE(t),
        last=LAST(t),
        deep=s(ice(0.33), ice(0.37)) * (1 - s(ice(0.44), ice(0.49))),
        lake=s(ice(0.94), ice(1)) * (1 - s(day(0.14), day(0.34))),
        today=s(day(0.22), day(0.46)),
    )
    o["cold"] = min(1, 1.25 * max(o["great"], o["middle"], o["last"]))
    return o


# ---------- the camera: second, where it stands (km east, km south, km up), where it looks, lens, and where the cut runs
SHOTS = [
    (84.0, 17.6, 53.2, 4.6, 29.0, 50.9, 2.02, 42, 28.45),
    (91.5, 21.7, 51.9, 3.05, 29.0, 50.95, 1.86, 46, 28.45),
    (ice(0.40), 21.7, 51.2, 3.05, 29.0, 50.95, 1.86, 46, 28.45),
    (ice(1.0), 22.1, 51.8, 2.75, 29.0, 50.95, 1.76, 46, 28.45),
    (day(0.333), 22.2, 52.1, 2.60, 29.2, 50.95, 1.68, 44, 28.45),
    (day(0.783), 19.9, 54.0, 2.32, 30.6, 50.95, 1.50, 40, 18.7),
    (day(1.04), 19.75, 54.1, 2.24, 30.8, 50.95, 1.50, 41, 18.7),
]


def view(t):
    return [follow([(a[0], a[i]) for a in SHOTS], t) for i in range(1, 9)]


# how far the picture is moved up in its frame, in parts of its width, so that the deep basin stands clear of the words
def lift(t):
    return follow([(84.0, 0.0), (91.5, 0.012), (ice(0.24), 0.036), (day(1.04), 0.036)], t)


# falling water: lip and foot (km east, km south, m), and how wide it looks in m
FALLS = [
    ((28.735, 48.955, 1985), (28.728, 49.045, 1560), 14),
    ((28.703, 49.575, 1340), (28.708, 49.640, 1240), 12),
    ((24.222, 53.332, 1466), (24.192, 53.304, 1280), 11),
]


def forest():
    """Where trees can stand: places, size, a number that decides when each one is there, and how green the place is today."""
    from scipy.ndimage import map_coordinates

    L, RGB, zs = V, V["rgb"], V["zs"]  # the grid as it was made, so that every tree keeps its place
    r = np.random.default_rng(5)
    n = 1500000
    x = np.concatenate([r.uniform(19.2, 34, n), r.uniform(34, 41, n // 5)])
    z = np.concatenate([r.uniform(47.7, 56.2, n), r.uniform(46, 56, n // 5)])
    u = r.random(len(x))
    size = np.clip(r.normal(31, 9, len(x)), 10, 58)
    jj, ii = np.interp(z, zs, np.arange(len(zs))), np.interp(x, XS, np.arange(len(XS)))
    look = lambda a: map_coordinates(a, [jj, ii], order=1).astype("f4")
    nd, dark, h = look(L["nd"]), look(RGB.mean(-1)), look(L["now"])
    gz, gx = np.gradient(L["now"], zs * 1000, axis=0), np.gradient(L["now"], XS * 1000, axis=1)
    st = look(np.hypot(gx, gz))
    p1 = np.clip((nd - 0.36) / 0.30, 0, 1) * np.clip((0.105 - dark) / 0.04, 0, 1) * np.clip(1.7 - st * 1.2, 0, 1)
    p0 = np.clip(look(L["knob"]) * 0.30 + 0.55, 0.1, 1) * np.clip((2800 - h) / 300, 0, 1)
    ok = u < np.maximum(p1, p0 * 0.8) * 0.55
    return dict(
        x=x[ok],
        z=z[ok],
        u=(u / 0.55)[ok],
        size=size[ok],
        p1=p1[ok],
        p0=p0[ok],
        jj=np.interp(z[ok], ZS, np.arange(len(ZS))),
        ii=ii[ok],
        turn=r.uniform(0, 6.28, int(ok.sum())),
        kind=r.integers(0, 3, int(ok.sum())),
    )


class Valley:
    def __init__(s):
        s.sc = kit.clean()
        s.cam = kit.Camera((1.0, 9000))
        s.materials()
        s.objects()
        s.lights()
        s.GX, s.GZ = np.meshgrid(XS, ZS)
        s.high = largest(s.GX, s.GZ)
        s.wood()

    # ---------- how everything looks
    def air(s, m, shader):
        """Air between a place and the camera."""
        d = m.n("CameraData")
        k = S(m, d.outputs["View Distance"])
        f = (1 - (k * (-1 / 900.0)).exp()) * m.val("haze", 0.8)
        e = m.n("Emission")
        m.put(e.inputs[0], m.mix(m.val("cold"), (0.34, 0.54, 0.88), (0.56, 0.68, 0.84)))
        m.put(e.inputs[1], 0.80)
        x = m.n("MixShader")
        m.put(x.inputs[0], f)
        m.t.links.new(shader, x.inputs[1])
        m.t.links.new(e.outputs[0], x.inputs[2])
        return x.outputs[0]

    def out(s, m, color, rough=0.85, spec=0.2, bump=None, glow=None, power=1.0, alpha=None):
        b = m.n("BsdfPrincipled")
        m.put(b.inputs["Base Color"], color)
        m.put(b.inputs["Roughness"], rough)
        m.put(b.inputs["Specular IOR Level"], spec)
        o = b.outputs[0]
        if bump is not None:
            m.put(b.inputs["Normal"], bump)
        if glow is not None:
            e = m.n("Emission")
            m.put(e.inputs[0], glow)
            m.put(e.inputs[1], power)
            a = m.n("AddShader")
            m.t.links.new(o, a.inputs[0])
            m.t.links.new(e.outputs[0], a.inputs[1])
            o = a.outputs[0]
        m.end(s.air(m, o), alpha)
        s.airy.append(m)
        return m

    def materials(s):
        s.airy = []
        m = s.m_land = Mat("land")
        p = m.pos()
        c = m.attr("rgb", "Color")
        wall = m.attr("wall")
        green = m.attr("green")
        f = m.noise(p, 0.55, 6, 0.66)
        q = m.noise(p, 2.6, 4, 0.65)
        streak = m.noise(m.scale(p, (1.0, 1.0, 0.10)), 0.62, 6, 0.68)
        blot = m.noise(p, 0.22, 5, 0.6)
        rock = m.mix(streak.step(0.30, 0.70), (0.205, 0.195, 0.182), (0.50, 0.475, 0.435))
        rock = m.mix(blot.step(0.52, 0.75) * 0.4, rock, (0.42, 0.335, 0.245))
        rock = m.mix((streak * 0.6 + f * 0.4).step(0.40, 0.28) * 0.55, rock, (0.085, 0.082, 0.080))
        col = m.mix(wall, m.mix(1.0, c, m.mix(f * 0.7 + q * 0.3, (0.55, 0.55, 0.55), (1.42, 1.42, 1.42)), "MULTIPLY"), rock)
        s.out(m, col, 0.9, 0.12, m.bump((f * 0.6 + q * 0.4) * (green * 1.6 + 0.6) + streak * wall * 1.3, 0.30, 0.85))
        m = s.m_ice = Mat("ice")
        p = m.pos()
        x, y, z = m.xyz(p)
        w = m.attr("flow", "Vector")
        u, v, _ = m.xyz(w)
        run = m.val("run")
        dirt = m.attr("dirt")
        thin = m.attr("thin")
        br = m.attr("broken")
        f = m.noise(p, 0.9, 5, 0.62)
        lo = m.noise(m.vec(u * 0.10 - run * 0.3, v * 1.5, 0.0), 1.1, 5, 0.6)
        cr = m.cells(
            m.add(m.vec((u - run) * 1.0, v * 0.28, 0.0), m.scale(m.noise(p, 0.5, 3, 0.5, color=True), 0.5)),
            1.7,
            "DISTANCE_TO_EDGE",
        )
        crack = cr.step(0.10, 0.015) * br
        clean = m.mix(lo.step(0.32, 0.68), (0.33, 0.50, 0.64), (0.70, 0.78, 0.84))
        clean = m.mix(z.step(22, 29) * 0.7, clean, (0.78, 0.82, 0.87))
        clean = m.mix(m.noise(p, 0.35, 5, 0.6).step(0.45, 0.65) * 0.5, clean, (0.80, 0.84, 0.88))
        clean = m.mix(crack * 0.9, clean, (0.045, 0.20, 0.36))
        rub = m.mix(f.step(0.35, 0.7), (0.075, 0.065, 0.058), (0.23, 0.205, 0.18))
        k = (dirt + (f - 0.5) * 0.5).step(0.28, 0.72)
        s.out(m, m.mix(k, clean, rub), 0.5, 0.35, m.bump(f * 0.6 - crack * 1.6 + lo * 1.4, 0.55, 0.9))
        # the cut face: granite, sand and mud, ice, water
        m = s.m_face = Mat("face")
        p = m.pos()
        _, y, z = m.xyz(p)
        q = m.vec(0.0, y, z)
        f = m.noise(q, 0.8, 6, 0.62)
        g = m.noise(q, 0.12, 4, 0.5)
        k = m.cells(q, 13.0, "F1", "Color")
        a, b, _ = m.xyz(k)
        dep = m.attr("down")
        big = m.noise(m.vec(0.0, y * 0.5 + z * 0.35, z - y * 0.12), 0.055, 4, 0.55, warp=1.2)
        body = m.mix(big.step(0.38, 0.62), (0.205, 0.195, 0.185), (0.345, 0.325, 0.295))
        body = m.mix(big.step(0.60, 0.68), body, (0.135, 0.135, 0.14))
        col = m.mix(f.step(0.3, 0.7), body, m.mix(1.0, body, (1.5, 1.5, 1.5), "MULTIPLY"))
        col = m.mix(a.step(0.22, 0.14) * 0.75, col, (0.045, 0.045, 0.045))
        col = m.mix(b.step(0.78, 0.86) * 0.5, col, (0.56, 0.49, 0.43))
        col = m.mix(g.step(0.45, 0.72) * 0.35, col, (0.26, 0.20, 0.15))
        j1 = ((y * 0.115 + (g - 0.5) * 0.9).fract() - 0.5).abs().step(0.4925, 0.5)
        j2 = ((dep * 0.22 + (g - 0.5) * 0.5) ** 0.75).fract()
        j2 = (j2 - 0.5).abs().step(0.487, 0.5) * dep.step(22, 2)
        jo = (j1 * 0.8).max(j2 * 0.9) * m.noise(q, 0.30, 3, 0.5).step(0.36, 0.56)
        col = m.mix(jo * 0.42, col, (0.085, 0.078, 0.07))
        col = m.mix(dep.step(0.30, 0.0) * 0.7, col, (0.12, 0.10, 0.07))
        col = m.mix(z.step(9.5, 0.5), col, (0.006, 0.007, 0.008))
        s.out(m, col, 0.82, 0.25, m.bump(f * 0.6 + g * 0.8 - jo * 1.2, 0.30, 0.9))
        m = s.m_fill = Mat("fill")
        p = m.pos()
        _, y, z = m.xyz(p)
        q = m.vec(0.0, y, z)
        f = m.noise(q, 1.4, 6, 0.65)
        g = m.noise(q, 0.13, 4, 0.5)
        u = (z + (g - 0.5) * 1.8) / 0.52
        k = u.floor()
        a = m.hash(k)
        peb = m.cells(m.vec(0.0, y, z * 1.5), 3.4, "F1", "Color")
        pa = m.xyz(peb)[0]
        c = m.ramp(
            a,
            [
                (0, (0.42, 0.32, 0.19)),
                (0.25, (0.30, 0.225, 0.14)),
                (0.45, (0.52, 0.42, 0.27)),
                (0.65, (0.235, 0.20, 0.155)),
                (0.82, (0.47, 0.35, 0.20)),
            ],
            "CONSTANT",
        )
        c = m.mix(f.step(0.35, 0.7) * 0.4, c, (0.20, 0.15, 0.095))
        c = m.mix(a.step(0.55, 0.8) * pa.step(0.55, 0.75) * 0.55, c, (0.55, 0.52, 0.47))
        e = u.fract()
        s.out(
            m,
            m.mix(e.step(0.10, 0.0) * 0.5, c, (0.09, 0.07, 0.05)),
            0.9,
            0.15,
            m.bump(f * 0.6 + e.step(0, 0.2) * 0.5 + pa * 0.4, 0.10, 0.8),
        )
        m = s.m_iceface = Mat("iceface")
        p = m.pos()
        _, y, z = m.xyz(p)
        q = m.vec(0.0, y, z)
        d = m.attr("down")
        hh = m.attr("thick")
        wide = m.attr("wide")
        f = m.noise(q, 0.5, 6, 0.62)
        g = m.noise(q, 0.09, 4, 0.5)
        band = ((d + (g - 0.5) * 5.4) * 3.1 + (f - 0.5) * 2.4).sin() * 0.5 + 0.5
        k = (d / wide.max(0.5)).clamp()
        c = m.ramp(k, [(0, (0.80, 0.88, 0.93)), (0.12, (0.50, 0.72, 0.84)), (0.5, (0.17, 0.43, 0.60)), (1, (0.055, 0.225, 0.37))])
        c = m.mix(band * 0.22 * k.step(1.0, 0.2), c, (0.80, 0.90, 0.95))
        low = (hh - d).step(1.0, 0.05)
        c = m.mix(low * f.step(0.35, 0.6), c, (0.13, 0.11, 0.09))
        v = m.cells(m.vec(0.0, y * 0.9 + (f - 0.5) * 1.2, z * 0.35), 0.42, "DISTANCE_TO_EDGE")
        c = m.mix(v.step(0.03, 0.0) * d.step(5, 0.5) * 0.6, c, (0.03, 0.16, 0.28))
        s.out(m, c, 0.28, 0.5, m.bump(f * 0.6 + band * 0.4, 0.10, 0.7), glow=c, power=0.12)
        m = s.m_lake = Mat("lake")
        p = m.pos()
        n = m.noise(p, 2.2, 4, 0.6, w=m.val("beat"))
        s.out(m, (0.012, 0.075, 0.095), 0.09, 0.6, m.bump(n, 0.010, 0.5))
        m = s.m_lakeface = Mat("lakeface")
        d = m.attr("down")
        s.out(m, m.ramp(d / 6, [(0, (0.10, 0.36, 0.42)), (1, (0.01, 0.08, 0.13))]), 0.2, 0.5, glow=(0.02, 0.16, 0.20), power=0.5)
        m = s.m_line = Mat("line")
        m.light(m.attr("rgb", "Color"), 1.15, alpha=m.attr("on"))
        m = s.m_fall = Mat("fall")
        p = m.pos()
        n = m.noise(m.vec(m.xyz(p)[0] * 3, m.xyz(p)[1] * 3, m.xyz(p)[2] * 0.5 + m.val("beat") * 2.4), 1.0, 4, 0.6)
        s.out(
            m, (0.80, 0.86, 0.90), 0.6, 0.2, glow=(0.8, 0.88, 0.95), power=0.35, alpha=(n.step(0.25, 0.62) * m.attr("on")).clamp()
        )

    def objects(s):
        s.land = Mesh("land", s.m_land)
        s.glacier = Mesh("glacier", s.m_ice)
        s.face = Mesh("face", s.m_face)
        s.fillf = Mesh("fill", s.m_fill)
        s.icef = Mesh("iceface", s.m_iceface)
        s.lake = Mesh("lake", s.m_lake)
        s.lakef = Mesh("lakeface", s.m_lakeface)
        s.falls = Mesh("falls", s.m_fall).shadows(False)
        s.lines = Mesh("lines", s.m_line).shadows(False)

    def wood(s):
        """Three small trees, copied to every place in the forest."""
        s.F = forest()
        s.trees = []
        print("trees", len(s.F["x"]))
        for t, (c, r) in enumerate([((0.030, 0.056, 0.019), 0.17), ((0.040, 0.066, 0.021), 0.21), ((0.052, 0.072, 0.026), 0.18)]):
            v, f = [], []
            for a, (z0, z1, rr) in enumerate([(0.06, 0.60, r), (0.36, 1.0, r * 0.64)]):
                b = len(v)
                v += [
                    (
                        rr * (1 + 0.25 * math.sin(k * 2.4 + t)) * math.cos(2 * math.pi * k / 7 + a),
                        rr * (1 + 0.25 * math.sin(k * 2.4 + t)) * math.sin(2 * math.pi * k / 7 + a),
                        z0,
                    )
                    for k in range(7)
                ] + [(0, 0, z1)]
                f += [(b + k, b + (k + 1) % 7, b + 7) for k in range(7)]
            m = Mat("leaf%d" % t)
            n = m.noise(m.pos(), 0.35, 4, 0.6)
            s.out(m, m.mix(n.step(0.3, 0.7), tuple(q * 0.7 for q in c), tuple(q * 1.9 for q in c)), 0.9, 0.1)
            me = bpy.data.meshes.new("tree")
            me.from_pydata(v, [], f)
            me.materials.append(m.mat)
            one = bpy.data.objects.new("one%d" % t, me)
            pts = bpy.data.meshes.new("places")
            o = kit.link(bpy.data.objects.new("forest%d" % t, pts))
            g = bpy.data.node_groups.new("g%d" % t, "GeometryNodeTree")
            [g.interface.new_socket("Geometry", in_out=w, socket_type="NodeSocketGeometry") for w in ("INPUT", "OUTPUT")]
            A, J = g.nodes.new, g.links.new
            i, e, q, b, na, nr, xyz = [
                A(k)
                for k in (
                    "NodeGroupInput",
                    "NodeGroupOutput",
                    "GeometryNodeInstanceOnPoints",
                    "GeometryNodeObjectInfo",
                    "GeometryNodeInputNamedAttribute",
                    "GeometryNodeInputNamedAttribute",
                    "ShaderNodeCombineXYZ",
                )
            ]
            b.inputs[0].default_value = one
            na.data_type = nr.data_type = "FLOAT"
            na.inputs[0].default_value = "s"
            nr.inputs[0].default_value = "r"
            J(i.outputs[0], q.inputs["Points"])
            J(b.outputs["Geometry"], q.inputs["Instance"])
            J(na.outputs[0], q.inputs["Scale"])
            J(nr.outputs[0], xyz.inputs[2])
            J(xyz.outputs[0], q.inputs["Rotation"])
            J(q.outputs[0], e.inputs[0])
            o.modifiers.new("g", "NODES").node_group = g
            s.trees.append((o, pts))

    def plant(s, q, g, cut, cam):
        """Put up the trees of this moment: none on ice or bare cliffs, and none before the cut."""
        from scipy.ndimage import map_coordinates

        F = s.F
        p = F["p0"] * (1 - q["today"]) + F["p1"] * q["today"]
        d = np.hypot(F["x"] - cam[0], F["z"] - cam[1])
        far = 13.0 if q["today"] > 0.5 else 11.0
        ok = (
            (F["u"] < p * (1 - q["cold"]) ** 2)
            & (F["x"] > cut + 0.02)
            & (d < far)
            & (np.abs((F["z"] - cam[1]) - (F["x"] - cam[0]) * -0.12) < d * 0.62 + 0.6)
            & (F["u"] < np.clip(1.6 - d / far * 1.2, 0.3, 1))
        )
        at_ = [F["jj"][ok], F["ii"][ok]]
        h = map_coordinates(g, at_, order=1)
        st = map_coordinates(s.steep, at_, order=1)
        size = (
            F["size"][ok]
            * (1 - q["cold"])
            * np.clip((1.45 - st) / 0.35, 0, 1)
            * np.clip((2850 - h) / 300, 0, 1)
            * np.clip((map_coordinates(L["river"], at_, order=1) - 0.018) / 0.01, 0, 1)
        )
        if q["lake"] > 0.01:
            size = size * np.clip((h - (1206 + 13 * q["lake"])) / 2, 0, 1) ** (1 if q["lake"] > 0.3 else q["lake"] * 3)
        x, z, turn, kind = F["x"][ok], F["z"][ok], F["turn"][ok], F["kind"][ok]
        big = size > 4
        for t, (o, me) in enumerate(s.trees):
            w = big & (kind == t)
            n = int(w.sum())
            me.clear_geometry()
            o.hide_render = n == 0
            if not n:
                continue
            me.vertices.add(n)
            me.vertices.foreach_set("co", P(x[w], z[w], h[w] - 1).astype("f4").ravel())
            for name, a in (("s", size[w] / 100), ("r", turn[w])):
                (me.attributes.get(name) or me.attributes.new(name, "FLOAT", "POINT")).data.foreach_set("value", a.astype("f4"))
            me.update()

    def water(s, q, cut, cam):
        """The waterfalls, as thin strips that face the camera."""
        on = (1 - q["cold"]) * float(smooth(0.5, 1, q["dig"]))
        V_, F_, O_ = [], [], []
        for a, b, w in FALLS:
            if a[0] < cut + 0.02 or on < 0.05:
                continue
            n = 30
            k = np.linspace(0, 1, n)
            x, z = a[0] + (b[0] - a[0]) * k**0.5, a[1] + (b[1] - a[1]) * k**0.5
            h = a[2] + (b[2] - a[2]) * k
            d = np.array([a[0] - cam[0], a[1] - cam[1]])
            d /= np.hypot(*d)
            side = np.array([-d[1], d[0]]) * w / 2000 * 1.0
            wide = (0.55 + 0.9 * k)[:, None]
            near = -d * 0.012
            b0 = sum(len(v) for v in V_)
            for e in (-1, 1):
                V_.append(P(x + near[0] + side[0] * e * wide[:, 0], z + near[1] + side[1] * e * wide[:, 0], h))
            i = np.arange(n - 1)
            F_.append(b0 + np.stack([i, i + 1, i + 1 + n, i + n], -1))
            O_.append(np.tile(np.clip(np.minimum(k * 12, (1 - k) * 5), 0, 1) * on, 2))
        s.falls.show(bool(V_))
        if V_:
            s.falls.faces(np.concatenate(V_), np.concatenate(F_))
            s.falls.attr(on=np.concatenate(O_))

    def lights(s):
        s.sun = kit.sun("sun", 5.2, (0, 0, 1), (1, 0.90, 0.77), 0.010)
        w = bpy.data.worlds.new("w")
        s.sc.world = w
        try:
            w.use_nodes = True
        except Exception:
            pass
        t = w.node_tree
        t.nodes.clear()
        c = t.nodes.new("ShaderNodeTexCoord")
        x = t.nodes.new("ShaderNodeSeparateXYZ")
        r = t.nodes.new("ShaderNodeValToRGB")
        b = t.nodes.new("ShaderNodeBackground")
        o = t.nodes.new("ShaderNodeOutputWorld")
        t.links.new(c.outputs["Generated"], x.inputs[0])
        t.links.new(x.outputs[2], r.inputs[0])
        t.links.new(r.outputs[0], b.inputs[0])
        t.links.new(b.outputs[0], o.inputs[0])
        e = r.color_ramp.elements
        e[0].position = 0.0
        e[1].position = 0.5
        s.sky = [e[0], e.new(0.12), e[2] if len(e) > 2 else e[1]]
        s.sky = sorted(r.color_ramp.elements, key=lambda q: q.position)
        s.back = b
        b.inputs[1].default_value = 0.55

    # ---------- the ground and the ice of one moment, on the whole grid
    def ground(s, q):
        up, ca, ro, no = L["upland"], L["canyon"], L["rock"], L["now"]
        g = up + (ca - up) * q["carve"]
        g = g + (ro - g) * q["dig"]
        solid = g
        if q["fill"] > 0:
            g = np.where(ro < no - 2, np.maximum(g, no - (1 - q["fill"]) * 620 + (1 - q["dig"]) * 320), g)
        x = s.GX
        front = lambda end, reach, drop: drop * (1 - np.sqrt(np.clip((x - end) / reach, 0, 1)))
        top = g.copy()
        wavy = 7 * L["knob"]
        if q["great"] > 0.002:
            top = np.maximum(top, s.high + wavy - front(mix(46, 16, q["great"]), 12, 1700))
        lt = L["last"] - L["gap"] * 520 + wavy * 0.4
        # the second glacier, about 140,000 years ago, was a little larger than the last one
        if q["middle"] > 0.002:
            top = np.maximum(top, lt + 70 - front(mix(46, 16, q["middle"]), 10, 1100))
        if q["last"] > 0.002:
            top = np.maximum(top, lt - front(mix(46, 16, q["last"]), 10, 1100))
        return g.astype("f4"), solid.astype("f4"), top.astype("f4")

    def level(s, q):
        if q["deep"] > 0.01:
            return 1222 + 320 * (1 - q["dig"]) - 60 * (1 - q["deep"])
        return 1206 + 13 * q["lake"] if q["lake"] > 0.01 else None

    def frame(s, t):
        cx, cz, ch, ax, az, ah, lens, cut = view(t)
        q = s.q = state(t)
        g, solid, top = s.ground(q)
        cold, today = q["cold"], q["today"]
        gz, gx = np.gradient(g, ZS * 1000, axis=0), np.gradient(g, XS * 1000, axis=1)
        s.steep = np.hypot(gx, gz)
        s.plant(q, g, cut, (cx, cz))
        s.water(q, cut, (cx, cz))
        i0 = int(np.searchsorted(XS, cut + 0.003))
        f = np.clip((cut - XS[i0 - 1]) / (XS[i0] - XS[i0 - 1]), 0, 1)
        at_ = lambda a: a[:, i0 - 1] * (1 - f) + a[:, i0] * f
        edge = lambda a: np.concatenate([at_(a)[:, None], a[:, i0:]], 1)
        X = np.concatenate([[cut], XS[i0:]])
        GX, GZ = np.meshgrid(X, ZS)
        G = edge(g)
        T = edge(top)
        fx, fz = np.gradient(G, X * 1000, axis=1), np.gradient(G, ZS * 1000, axis=0)
        steep = np.hypot(fx, fz)
        steep = steep if q["carve"] == 1 else steep * q["carve"] + gaussian_filter(steep, 3) * (1 - q["carve"])
        kn = edge(L["knob"])
        small = edge(L["small"])
        sm = lambda a, b, v: smooth(a, b, v)
        # --- colors of the ground
        n1 = kn
        rock = np.clip(sm(0.62, 1.15, steep + 0.10 * n1) + np.clip((G - 2620 + 90 * n1) / 420, 0, 1) * 0.75, 0, 1)
        flat = sm(0.11, 0.03, steep) * sm(-0.6, 0.8, n1)
        river = edge(L["river"])
        creek = edge(L["creek"])
        W = np.array([0.045, 0.070, 0.024]) + np.array([0.022, 0.024, 0.010]) * np.clip(n1, -1, 1)[..., None]
        W = W + (np.array([0.155, 0.180, 0.062]) - W) * (flat * 0.8)[..., None]
        bare = np.array([0.20, 0.182, 0.155]) + np.array([0.05, 0.045, 0.04]) * np.clip(small / 25, -1, 1)[..., None]
        W = W + (bare - W) * min(1, cold * 1.3)
        stone = np.array([0.40, 0.385, 0.36]) + np.array([0.07, 0.07, 0.065]) * np.clip(small / 22, -1, 1)[..., None]
        W = W + (stone - W) * rock[..., None]
        snow = cold * sm(1.0, 0.45, steep) * sm(1560, 2150, G + 95 * n1)
        W = W + (np.array([0.84, 0.87, 0.92]) - W) * snow[..., None]
        if today > 0:
            c = edge(RGB)
            nd = edge(L["nd"])
            gray = c.mean(-1, keepdims=True)
            c = np.clip((gray + (c - gray) * 1.18) * 1.42, 0.004, 0.9)
            tree = np.clip((nd - 0.28) / 0.27, 0, 1)[..., None]
            c = c + (np.array([0.034, 0.054, 0.021]) - c) * (tree * 0.55)
            W = W + (c - W) * today
        wet = np.maximum(sm(0.024, 0.012, river), sm(0.012, 0.006, creek) * 0.8) * (1 - 0.6 * cold)
        W = W + (np.array([0.018, 0.070, 0.085]) - W) * wet[..., None]
        wall = sm(0.80, 1.45, steep) * (1 - snow * 0.7)
        green = np.clip(W[..., 1] * 8 - W[..., 0] * 6, 0, 1) * (1 - wall)
        s.land.grid(P(GX, GZ, G))
        a = s.land.me.attributes.get("rgb") or s.land.me.attributes.new("rgb", "FLOAT_COLOR", "POINT")
        a.data.foreach_set("color", np.concatenate([W, np.ones_like(W[..., :1])], -1).astype("f4").ravel())
        s.land.attr(wall=wall, green=green)
        # --- the ice
        thick = T - G
        on = q["great"] + q["middle"] + q["last"] > 0.002 and bool((thick > 5).any())
        s.glacier.show(on)
        s.icef.show(on)
        if on:
            k = 2
            h2, w2 = thick.shape
            jj, ii = np.arange(0, h2, k), np.arange(0, w2, k)
            t2 = thick[jj][:, ii]
            m = t2 > 4
            keep = m[1:, 1:] | m[:-1, 1:] | m[1:, :-1] | m[:-1, :-1]
            x2, z2 = GX[jj][:, ii], GZ[jj][:, ii]
            rim = np.clip(t2 / 60, 0, 1)
            H = np.where(m, T[jj][:, ii], G[jj][:, ii] - 14)
            join = z2 + 0.12 * np.sin(x2 * 0.9) - np.where(x2 < 32.6, 51.4 - (31 - x2) * 0.09, 99)
            if q["great"] > 0.002:
                dirt = sum(
                    k
                    * smooth(end, end - 0.5, x2)
                    * np.exp(-(((z2 - path(np.clip(x2, 20, end))) / (wide * mix(1, 0.45, smooth(29, end, x2)))) ** 2))
                    for path, end, wide, k in RUBBLE
                )
            else:
                dirt = (
                    1.15 * np.exp(-((join / 0.075) ** 2))
                    + 0.9 * np.exp(-(((join - 0.42) / 0.045) ** 2))
                    + 0.8 * np.exp(-(((join + 0.36) / 0.04) ** 2))
                )
            dirt = np.maximum(dirt, np.clip(1 - t2 / 34, 0, 1) * 0.9)
            hx, hz = np.gradient(H, x2[0] * 1000, axis=1), np.gradient(H, z2[:, 0] * 1000, axis=0)
            br = np.clip(np.hypot(hx, hz) * 5, 0.22, 1) * np.clip(t2 / 80, 0, 1)
            s.glacier.grid(P(x2, z2, H), keep=keep)
            s.glacier.attr(flow=np.stack([-(x2 * 10), z2 * 10, x2 * 0], -1), dirt=dirt, thin=rim, broken=br)
            s.m_ice.set(run=t * 0.22)
        # --- the cut face: granite below, then sand and mud, then ice or water
        zz = ZS
        j = (zz > 43.5) & (zz < 60)
        zz = zz[j]
        top0, g0, so = at_(top)[j], at_(g)[j], np.minimum(at_(g), at_(solid))[j]
        xc = np.full_like(zz, cut)

        def strip(ob, a, b, n, off, **kw):
            k = np.linspace(0, 1, n)[:, None]
            h = a[None] * (1 - k) + b[None] * k
            o = P(np.full_like(h, cut) - off, np.repeat(zz[None], n, 0), h)
            ob.grid(o, flip=False)
            return h

        k = np.linspace(0, 1, 60)[:, None] ** 1.5
        h = so[None] * (1 - k) + (-DEEP) * k
        s.face.grid(P(np.full_like(h, cut), np.repeat(zz[None], 60, 0), h))
        s.face.attr(down=(so[None] - h) / 100, fade=h * 0 + 1)
        ok = (g0 - so) > 1.5
        s.fillf.show(bool(ok.any()))
        if ok.any():
            h = strip(s.fillf, g0, so, 24, 0.0012)
        s.icef.show(on and bool(((top0 - g0) > 4).any()))
        if on and ((top0 - g0) > 4).any():
            th = np.maximum(0, np.where(top0 - g0 > 4, top0 - g0, 0))
            h = strip(s.icef, g0 + th, g0, 30, 0.0018)
            s.icef.attr(
                down=(g0 + th - h) / 100, thick=np.repeat(th[None], 30, 0) / 100, wide=np.repeat(even(zz, th)[None], 30, 0) / 100
            )
        lv = s.level(q)
        s.lake.show(lv is not None)
        s.lakef.show(lv is not None and cut < 32)
        if lv is not None:
            a, b = np.meshgrid(np.linspace(cut, 32.9, 60), np.linspace(49.2, 53.3, 60))
            s.lake.grid(P(a, b, a * 0 + lv))
            jn = (zz > 49.2) & (zz < 53.3)
            th = np.where(jn & (g0 < lv), lv - g0, 0)
            h = strip(s.lakef, g0 + th, g0, 12, 0.0015)
            s.lakef.attr(down=(lv - h) / 10 * 0.1)
        # --- older shapes of the land as lines on the cut face
        V_, F_, C_, O_ = [], [], [], []

        def line(hh, color, on_, width=11.0, dash=0.10):
            if on_ < 0.03:
                return
            ok = hh > np.maximum(g0, top0) + 45
            d = np.floor(zz / dash).astype(int) % 2 == 0
            y = np.gradient(hh, zz * 1000)
            n_ = np.sqrt(1 + y * y)
            lo, hi = P(xc - 0.02, zz, hh - width * n_), P(xc - 0.02, zz, hh + width * n_)
            b = sum(len(v) for v in V_)
            m_ = len(zz)
            V_.append(np.concatenate([lo, hi]))
            k = np.arange(m_ - 1)[ok[:-1] & ok[1:] & d[:-1]]
            F_.append(b + np.stack([k, k + 1, k + 1 + m_, k + m_], -1))
            C_.append(np.tile([*color, 1.0], (2 * m_, 1)))
            O_.append(np.full(2 * m_, on_))

        see = 1 - float(smooth(day(0.18), day(0.34), t))
        line(at_(L["upland"])[j], (1.0, 0.80, 0.34), min(1, q["carve"] * 3) * see * float(smooth(ice(1.0), ice(0.0), 0) + 1))
        line(at_(L["canyon"])[j], (0.62, 0.86, 1.0), min(1, q["dig"] * 3) * see)
        some = [len(x) for x in F_]
        s.lines.show(bool(sum(some)))
        if sum(some):
            s.lines.faces(np.concatenate(V_), np.concatenate(F_))
            a = s.lines.me.attributes.get("rgb") or s.lines.me.attributes.new("rgb", "FLOAT_COLOR", "POINT")
            a.data.foreach_set("color", np.concatenate(C_).astype("f4").ravel())
            s.lines.attr(on=np.concatenate(O_))
        # --- air, light, camera
        for m in s.airy:
            m.set(cold=cold, haze=0.80 + 0.06 * cold, beat=t * 0.5)
        A, B, C = [
            np.array(a) * (1 - cold) + np.array(b) * cold
            for a, b in (
                ((0.52, 0.72, 0.98), (0.66, 0.76, 0.88)),
                ((0.13, 0.36, 0.88), (0.30, 0.46, 0.72)),
                ((0.012, 0.09, 0.42), (0.06, 0.16, 0.40)),
            )
        ]
        for e, c in zip(s.sky, (A, B, C)):
            e.color = (*c, 1)
        s.sun.data.energy = 5.2 - 0.9 * cold + 1.0 * float(smooth(day(0.33), day(0.83), t))
        az_, el = math.radians(mix(214, 247, float(smooth(day(0.29), day(0.83), t)))), math.radians(
            mix(29, 31, float(smooth(day(0.29), day(0.83), t)))
        )
        from_ = (math.sin(az_) * math.cos(el), math.cos(az_) * math.cos(el), math.sin(el))
        s.sun.rotation_euler = kit.Vector(from_).to_track_quat("Z", "Y").to_euler()
        d = np.array([ax - cx, az - cz])
        s.cam.aim(tuple(P(cx, cz, ch * 1000)), tuple(P(ax, az, ah * 1000)), lens=lens)
        s.cam.c.shift_x = -0.055
        s.cam.c.shift_y = -lift(t)
        return q


if __name__ == "__main__":
    out, W, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    os.makedirs(out, exist_ok=True)
    T = []
    for a in sys.argv[4:]:
        T += list(np.arange(*[float(v) for v in a.split(":")])) if ":" in a else [float(a)]
    w = Valley()
    kit.setup(W, round(W * 9 / 16), spp, black=False)
    for t in T:
        a = time.time()
        w.frame(t)
        b = time.time()
        kit.picture(f"{out}/{t:07.3f}.exr")
        print(f"{t:.2f} s  {ago(t):.3f} Ma  build {b - a:.1f}  render {time.time() - b:.1f}", flush=True)
