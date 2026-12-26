"""The small animals on the sedges, in millimeters: leafhopper, planthopper, long-legged fly, orbweaver with its web."""

import math

import numpy as np

import kit3d as k
import mats
import plants as p
from beasts import colored, egg, melt, surface
from kit_np import fbm, smooth
from plants import lin, unit

MM = 0.001


class Put:
    """Turns millimeters of an animal into places in the scene. ahead: where its head points, up: away from the leaf"""

    def __init__(self, at, ahead, up, scale=1.0):
        x = -unit(ahead)
        z = unit(np.asarray(up, float) - x * (np.asarray(up, float) @ x))
        self.R = np.stack([x, np.cross(z, x), z], 1)
        self.at, self.s = np.asarray(at, float), scale * MM

    def __call__(self, P):
        return np.asarray(P, float) @ self.R.T * self.s + self.at


def shell(name, rough=0.35, coat=0.5, glow=0.12, metal=0.0):
    q = k.Nodes(name)
    c = q.n("Attribute", attribute_name="Col").outputs["Color"]
    b = q.n("BsdfPrincipled")
    q.put(c, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Coat Weight"].default_value = coat
    b.inputs["Coat Roughness"].default_value = 0.12
    b.inputs["Metallic"].default_value = metal
    t = q.n("BsdfTranslucent")
    q.put(c, t.inputs[0])
    m = q.n("MixShader")
    m.inputs[0].default_value = glow
    q.put(b.outputs[0], m.inputs[1])
    q.put(t.outputs[0], m.inputs[2])
    o = q.n("OutputMaterial")
    q.t.links.new(m.outputs[0], o.inputs[0])
    return q.m


def film(name, tint=(0.95, 0.97, 0.98), clear=0.72):
    """A wing that one can look through; veins are in the color, and dense where alpha is 1."""
    q = k.Nodes(name)
    a = q.n("Attribute", attribute_name="Col")
    b = q.n("BsdfPrincipled")
    q.put(a.outputs["Color"], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.18
    b.inputs["Coat Weight"].default_value = 0.7
    t = q.n("BsdfTransparent")
    t.inputs[0].default_value = (*tint, 1)
    m = q.n("MixShader")
    q.put(q.math("MULTIPLY", q.math("SUBTRACT", 1.0, a.outputs["Alpha"]), clear), m.inputs[0])
    q.put(b.outputs[0], m.inputs[1])
    q.put(t.outputs[0], m.inputs[2])
    o = q.n("OutputMaterial")
    q.t.links.new(m.outputs[0], o.inputs[0])
    return q.m


_m = {}


def M(name, *a, **b):
    if name not in _m:
        _m[name] = (film if name.startswith("wing") else shell)(name, *a, **b)
    return _m[name]


def body(f, lo, hi, step, paint, put, mat, name):
    v, t, _ = surface(f, lo, hi, step)
    return colored(name, put(v), t, paint(v), mat)


def leg(b, P, r, c, spines=0, rng=None):
    P = np.asarray(P, float)
    n = len(P)
    b.stem(k.spline(P, 5), np.interp(np.linspace(0, 1, (n - 1) * 5 + 1), np.linspace(0, 1, len(r)), r), c, 7, 0)
    if spines:
        a, e = P[-2], P[-1]
        d = unit(e - a)
        for i in range(spines):
            q = a + (e - a) * (0.12 + 0.86 * i / spines)
            o = unit(rng.normal(0, 1, 3) - d * 0 + [0, 0, 0.2])
            o = unit(o - d * (o @ d) + d * 0.7)
            b.stem(np.array([q, q + o * 0.30]), [0.022, 0.004], np.asarray(c) * 0.55, 4, 0)


def sheet(X, Y, Z, C, A, put, mat, name):
    ny, nx = X.shape
    from land import grid_mesh

    o = grid_mesh(name, put(np.stack([X, Y, Z], -1).reshape(-1, 3)).reshape(ny, nx, 3), nx, ny, mat, C, A)
    return o


def hopper(put, kind="green", seed=1):
    """A leafhopper: a wedge with wings like a roof and a comb of spines on its long hind legs."""
    r = np.random.default_rng(seed)
    pal = dict(
        green=("#7fae34", "#a8c63c", "#4c7d1f", "#3c2a1c"),
        brown=("#a5814f", "#c7a86f", "#5d4128", "#2a1a12"),
        straw=("#c9b45a", "#dccb7c", "#7c6a2c", "#3a2416"),
    )[kind]
    base, light, dark, eye = (lin(q) for q in pal)

    def f(P):
        A = np.stack([P[..., 0], np.abs(P[..., 1]), P[..., 2]], -1)
        d = egg(P, (0.3, 0, 0.80), (2.0, 0.62, 0.58))
        d = melt(d, egg(P, (-0.98, 0, 1.06), (0.86, 0.95, 0.52)), 0.24)
        d = melt(d, egg(P, (-1.62, 0, 0.98), (0.66, 0.90, 0.42)), 0.30)
        d = melt(d, egg(P, (-2.02, 0, 0.88), (0.44, 0.56, 0.32)), 0.30)
        return melt(d, egg(A, (-1.66, 0.80, 1.02), (0.31, 0.19, 0.25)), 0.03)

    def paint(v):
        x, y, z = v.T
        c = np.broadcast_to(base, v.shape).copy()
        c = np.where((z < 0.75)[:, None], light * 0.95, c)
        seam = smooth(np.abs(x + 1.42 + 0.16 * np.abs(y) ** 2), 0.035, 0.0)[:, None] * (z > 0.8)[:, None]
        c = c * (1 - 0.6 * seam) + dark * 0.6 * seam
        spots = (
            smooth(fbm(x * 3.1 + seed, y * 3.1, 7, 3), 0.12, 0.30)[:, None] * (z > 0.9)[:, None] * (x < -0.6)[:, None]
        )
        c = c * (1 - 0.55 * spots) + dark * 0.55 * spots
        e = np.linalg.norm((np.stack([x, np.abs(y), z], -1) - [-1.66, 0.82, 1.02]) / [0.32, 0.21, 0.26], axis=1) < 1.04
        return np.where(e[:, None], eye, c)

    body(f, (-2.8, -1.25, 0.0), (2.6, 1.25, 1.9), 0.036, paint, put, M("shell"), "hopper")
    # the wings: from the ridge on the back down the sides
    u, w = np.meshgrid(np.linspace(0, 1, 260), np.linspace(0, 1, 80))
    for s in (-1, 1):
        x = -0.62 + 3.65 * u
        ang = w * 1.75
        wide = 0.98 * (1 - 0.50 * smooth(u, 0.45, 1.0)) * smooth(u, -0.12, 0.10)
        high = 0.86 * (1 - 0.42 * smooth(u, 0.35, 1.0))
        lo = w * np.sqrt(np.clip(1 - (np.clip(u - 0.70, 0, 1) / 0.30) ** 2, 0, 1))  # a round end
        y = s * (0.03 + wide * np.sin(ang * lo / np.maximum(w, 1e-6)))
        z = 0.80 + high * np.cos(ang * lo / np.maximum(w, 1e-6))
        veins = np.zeros_like(u)
        for v0, bend in ((0.16, 0.10), (0.36, 0.02), (0.58, -0.05), (0.80, -0.12)):
            veins = np.maximum(veins, smooth(np.abs(w - (v0 + bend * u)), 0.022, 0.006))
        for x0 in (0.70, 0.86):
            veins = np.maximum(veins, smooth(np.abs(u - x0 - 0.05 * np.sin(w * 7)), 0.010, 0.003) * (w > 0.12))
        edge = smooth(w, 0.94, 0.985)
        c = (
            base[None, None] * (1 - veins[..., None]) + light[None, None] * 1.15 * veins[..., None]
            if kind == "green"
            else base[None, None] * 1.1 * (1 - veins[..., None]) + dark[None, None] * veins[..., None]
        )
        if kind != "green":
            sp = smooth(fbm(u * 9 + seed, w * 5, 9, 3), 0.10, 0.28)[..., None]
            c = c * (1 - 0.6 * sp) + dark * 0.6 * sp
        c = c * (1 - edge[..., None]) + light * edge[..., None]
        a = np.clip(1 - 0.75 * smooth(u, 0.66, 0.95) + veins, 0, 1)
        sheet(x, y, z, c, a, put, M("wing hopper", (0.9, 0.95, 0.8), 0.6), "wing")
    b = p.B()
    for s in (-1, 1):
        q = lambda *a: [[x, s * y, z] for x, y, z in a]
        leg(b, q((-1.1, 0.35, 0.60), (-1.45, 0.75, 0.50), (-1.75, 0.95, 0.0)), [0.10, 0.075, 0.04], light * 0.9)
        leg(b, q((-0.4, 0.45, 0.50), (-0.45, 0.95, 0.50), (-0.75, 1.20, 0.0)), [0.10, 0.075, 0.04], light * 0.9)
        leg(b, q((0.25, 0.50, 0.50), (0.75, 1.00, 0.74), (1.25, 1.18, 0.66)), [0.14, 0.12, 0.07], light)
        leg(b, q((1.25, 1.18, 0.66), (2.00, 1.24, 0.36), (2.75, 1.26, 0.05)), [0.075, 0.06, 0.045], light, 16, r)
        leg(b, q((2.75, 1.26, 0.05), (3.05, 1.26, 0.0), (3.30, 1.24, 0.0)), [0.045, 0.035, 0.02], dark)
        leg(b, q((-2.10, 0.40, 0.86), (-2.50, 0.72, 1.05), (-3.05, 1.15, 1.12)), [0.045, 0.014, 0.005], dark)
    colored("legs", put(np.concatenate(b.v)), np.array(b.f), np.concatenate(b.c), M("shell"))


def planthopper(put, seed=4):
    """A delphacid planthopper: small and brown, with long clear wings and a spur on the hind leg."""
    base, light, dark = lin("#8a6238"), lin("#c9a56a"), lin("#38241a")
    r = np.random.default_rng(seed)

    def f(P):
        A = np.stack([P[..., 0], np.abs(P[..., 1]), P[..., 2]], -1)
        d = egg(P, (0.25, 0, 0.55), (1.15, 0.42, 0.42))
        d = melt(d, egg(P, (-0.75, 0, 0.72), (0.48, 0.52, 0.36)), 0.14)
        d = melt(d, egg(P, (-1.22, 0, 0.70), (0.32, 0.30, 0.28)), 0.10)
        return melt(d, egg(A, (-1.12, 0.30, 0.70), (0.20, 0.13, 0.19)), 0.02)

    def paint(v):
        x, y, z = v.T
        c = np.where((z > 0.75)[:, None] & (np.abs(y) < 0.10)[:, None], light, base)
        c = np.where((x > 0.2)[:, None] & (np.sin(x * 14) > 0.3)[:, None], dark, c)
        e = np.linalg.norm((np.stack([x, np.abs(y), z], -1) - [-1.12, 0.31, 0.70]) / [0.21, 0.15, 0.20], axis=1) < 1.05
        return np.where(e[:, None], lin("#5a1512"), c)

    body(f, (-1.7, -0.8, 0.0), (1.6, 0.8, 1.25), 0.03, paint, put, M("shell"), "planthopper")
    u, w = np.meshgrid(np.linspace(0, 1, 240), np.linspace(0, 1, 80))
    for s in (-1, 1):
        x = -0.45 + 2.9 * u
        lo = w * np.sqrt(np.clip(1 - (np.clip(u - 0.70, 0, 1) / 0.30) ** 2, 0, 1))
        y = s * (0.015 + 0.55 * smooth(u, -0.1, 0.12) * (1 - 0.35 * u) * np.sin(1.55 * lo))
        z = 0.55 + 0.50 * (1 - 0.35 * u) * np.cos(1.55 * lo)
        veins = np.zeros_like(u)
        for v0, bend in ((0.14, 0.12), (0.34, 0.06), (0.55, 0.0), (0.78, -0.08)):
            veins = np.maximum(veins, smooth(np.abs(w - (v0 + bend * u)), 0.028, 0.008))
        veins = np.maximum(veins, smooth(np.abs(u - 0.64), 0.012, 0.003))
        c = lin("#c8a878")[None, None] * (1 - veins[..., None]) + dark * veins[..., None]
        sheet(x, y, z, c, np.clip(0.15 + veins, 0, 1), put, M("wing brown", (0.93, 0.88, 0.78), 0.72), "wing")
    b = p.B()
    for s in (-1, 1):
        q = lambda *a: [[x, s * y, z] for x, y, z in a]
        leg(b, q((-0.8, 0.25, 0.45), (-1.0, 0.60, 0.40), (-1.25, 0.72, 0.0)), [0.06, 0.05, 0.03], light)
        leg(b, q((-0.4, 0.30, 0.40), (-0.35, 0.72, 0.42), (-0.50, 0.90, 0.0)), [0.06, 0.05, 0.03], light)
        leg(b, q((0.1, 0.30, 0.40), (0.55, 0.62, 0.58), (1.25, 0.72, 0.05)), [0.09, 0.07, 0.04], light, 5, r)
        leg(b, q((1.25, 0.72, 0.05), (1.45, 0.74, 0.0), (1.62, 0.74, 0.0)), [0.035, 0.03, 0.02], dark)
        leg(b, q((-1.20, 0.30, 0.58), (-1.42, 0.50, 0.62), (-1.62, 0.66, 0.70)), [0.075, 0.075, 0.03], light)
        leg(b, q((-1.62, 0.66, 0.70), (-1.95, 0.88, 0.90), (-2.15, 1.05, 1.05)), [0.014, 0.010, 0.004], dark)
    colored("legs", put(np.concatenate(b.v)), np.array(b.f), np.concatenate(b.c), M("shell"))


def fly(put, seed=6):
    """A long-legged fly: a metal-green body on stilts."""

    def f(P):
        A = np.stack([P[..., 0], np.abs(P[..., 1]), P[..., 2]], -1)
        d = egg(P, (-0.45, 0, 2.25), (0.88, 0.66, 0.70))
        d = melt(d, egg(P, (0.95, 0, 2.02), (1.35, 0.44, 0.42), k.turn(y=8)), 0.12)
        d = np.minimum(d, egg(P, (-1.62, 0, 2.25), (0.30, 0.34, 0.42)))
        return melt(d, egg(A, (-1.66, 0.34, 2.32), (0.36, 0.34, 0.52)), 0.03)

    def paint(v):
        x, y, z = v.T
        g = 0.5 + 0.5 * np.sin(x * 2.2 + z * 1.6)
        c = (
            lin("#1e8f4a")[None] * (1 - g[:, None])
            + lin("#b08a1e")[None] * g[:, None] * 0.6
            + lin("#1a7f8a")[None] * 0.25
        )
        c = np.where((x > 0.3)[:, None] & (np.sin(x * 10.5) > 0.75)[:, None], lin("#08281a"), c)
        e = np.linalg.norm((np.stack([x, np.abs(y), z], -1) - [-1.66, 0.35, 2.32]) / [0.38, 0.36, 0.54], axis=1) < 1.03
        return np.where(e[:, None], lin("#7d2417"), c)

    body(f, (-2.3, -1.0, 1.2), (2.6, 1.0, 3.2), 0.05, paint, put, M("metal", 0.22, 0.6, 0.0, 0.75), "fly")
    b = p.B()
    dark, tan = lin("#1d1a14"), lin("#a98a4a")
    for s in (-1, 1):
        q = lambda *a: [[x, s * y, z] for x, y, z in a]
        leg(
            b,
            q((-0.95, 0.30, 1.70), (-1.55, 0.90, 2.05), (-2.20, 1.25, 0.95), (-2.80, 1.45, 0.0)),
            [0.070, 0.055, 0.032, 0.014],
            tan,
        )
        leg(
            b,
            q((-0.40, 0.40, 1.65), (-0.45, 1.45, 2.40), (-0.65, 2.30, 1.10), (-0.95, 2.70, 0.0)),
            [0.075, 0.058, 0.034, 0.014],
            tan,
        )
        leg(
            b,
            q((0.05, 0.40, 1.65), (1.05, 1.15, 2.55), (2.20, 1.75, 1.10), (3.10, 2.05, 0.0)),
            [0.080, 0.062, 0.036, 0.014],
            dark,
        )
        leg(b, q((-1.92, 0.08, 2.42), (-2.18, 0.20, 2.62), (-2.60, 0.34, 2.95)), [0.05, 0.03, 0.006], dark)
        for i in range(6):  # bristles on the back
            x = -0.95 + 0.24 * i + 0.05 * s
            z = 2.25 + 0.70 * math.sqrt(max(0, 1 - ((x + 0.45) / 0.88) ** 2) * 0.86)
            b.stem(
                np.array([[x, s * 0.24, z], [x + 0.18, s * 0.32, z + 0.24], [x + 0.46, s * 0.38, z + 0.34]]),
                [0.016, 0.010, 0.003],
                dark,
                4,
                0,
            )
    colored("legs", put(np.concatenate(b.v)), np.array(b.f), np.concatenate(b.c), M("shell"))
    u, w = np.meshgrid(np.linspace(0, 1, 240), np.linspace(-1, 1, 90))
    for s in (-1, 1):
        half = 0.72 * np.sin(np.clip(u * 0.93 + 0.03, 0, 1) ** 0.62 * math.pi) ** 0.75
        L = 4.3 * u
        a = math.radians(17)
        px, py = L, half * w + 0.16
        x = -0.25 + px * math.cos(a) - 0 * py
        y = s * (0.34 + px * math.sin(a) + py * math.cos(a) * 0.92)
        z = 2.72 + 0.10 * u - 0.10 * (w**2) * u + 0.05 * np.sin(u * 9) * w
        veins = np.zeros_like(u)
        for v0, bend in ((-0.92, 0.1), (-0.55, 0.45), (-0.15, 0.35), (0.25, 0.10), (0.62, -0.25)):
            veins = np.maximum(veins, smooth(np.abs(w - (v0 + bend * u)), 0.050, 0.014))
        veins = np.maximum(veins, smooth(np.abs(u - 0.58 - 0.05 * w), 0.010, 0.003) * (np.abs(w) < 0.35))
        c = lin("#8a8f86")[None, None] * (1 - veins[..., None]) + lin("#2a2418") * veins[..., None]
        sheet(x, y, z, c, np.clip(0.02 + veins, 0, 1), put, M("wing clear", (0.97, 0.98, 0.97), 0.90), "wing")


def spider(put, seed=9):
    """A small orbweaver, head down in the middle of its web."""
    base, light, dark = lin("#b98a4e"), lin("#ecd9a8"), lin("#3b2616")

    def f(P):
        d = egg(P, (0.95, 0, 0.55), (1.35, 1.02, 0.95))
        d = melt(d, egg(P, (-0.72, 0, 0.35), (0.78, 0.60, 0.42)), 0.12)
        return melt(
            d,
            egg(np.stack([P[..., 0], np.abs(P[..., 1]), P[..., 2]], -1), (-1.45, 0.16, 0.30), (0.26, 0.14, 0.16)),
            0.05,
        )

    def paint(v):
        x, y, z = v.T
        a = x > 0.05
        leafy = np.abs(y) < 0.52 * np.sin(np.clip((x + 0.2) / 2.6, 0, 1) * math.pi) ** 0.8 * (1 + 0.22 * np.sin(x * 11))
        c = np.where(leafy[:, None], dark * 1.5, light)
        c = np.where(((np.abs(np.abs(y) - 0.18 - 0.05 * np.sin(x * 9)) < 0.05) & leafy)[:, None], light, c)
        c = np.where((z < 0.3)[:, None], base * 0.6, c)
        front = np.where((np.abs(y) < 0.10)[:, None], dark, base)
        return np.where(a[:, None], c, front)

    body(f, (-1.9, -1.2, -0.6), (2.5, 1.2, 1.7), 0.05, paint, put, M("shell"), "spider")
    b = p.B()
    for s in (-1, 1):
        for x0, ang, L in ((-1.10, 2.55, 5.4), (-0.90, 2.05, 5.0), (-0.65, 1.35, 3.3), (-0.45, 0.62, 4.9)):
            d = np.array([math.cos(ang), s * math.sin(ang), 0])
            a = np.array([x0, s * 0.40, 0.30])
            P = np.array(
                [a, a + d * L * 0.34 + [0, 0, 0.85], a + d * L * 0.62 + [0, 0, 0.62], a + d * L + [0, 0, -0.10]]
            )
            n = 16
            t = np.linspace(0, 1, n)
            c = np.where((np.sin(t * 19) > 0.35)[:, None], dark, light * 0.85)
            b.stem(k.spline(P, 5), np.linspace(0.115, 0.03, n), c, 7, 0)
        for i in range(2):
            b.ball(
                (-1.32 - 0.10 * i, s * (0.10 + 0.13 * i), 0.62 - 0.04 * i), 0.075, lin("#060505"), (0, 0, 1), 0, 6, 8
            )
    f3 = [q for q in b.f if len(q) == 3]
    f4 = [q for q in b.f if len(q) == 4]
    V, C = put(np.concatenate(b.v)), np.concatenate(b.c)
    colored("legs", V, np.array(f4), C, M("shell"))
    colored("eyes", V, np.array(f3), C, M("shell"))


def web(c0, X, Y, R, anchors, seed=3):
    """An orb web in the plane of X and Y round c0, hung from the anchors (places in the scene)."""
    r = np.random.default_rng(seed)
    b = p.B()
    thread = lin("#f4f1e8")
    n = 26
    ang = np.arange(n) / n * 2 * math.pi + r.normal(0, 0.035, n)
    rim = R * (1 + 0.10 * np.sin(ang * 3 + 1) + r.normal(0, 0.02, n))
    at = lambda a, q: c0 + (X * np.cos(a) + Y * np.sin(a)) * q
    for a, q in zip(ang, rim):
        b.stem(np.array([at(a, 0.0006), at(a, q * 1.02)]), 0.0000095, thread, 4, 0)
    for i in range(n):  # the frame
        b.stem(
            np.array([at(ang[i], rim[i] * 1.02), at(ang[(i + 1) % n], rim[(i + 1) % n] * 1.02)]), 0.000012, thread, 4, 0
        )
    for q in anchors:
        q = np.asarray(q, float)
        d = q - c0
        a = math.atan2(d @ Y, d @ X)
        j = int(np.argmin(np.abs(np.angle(np.exp(1j * (ang - a))))))
        b.stem(np.array([at(ang[j], rim[j] * 1.02), q]), 0.000014, thread, 4, 0)
    turns = 19
    for j in range(turns):
        s0 = 0.22 + 0.76 * j / turns
        P = []
        for i in range(n + 1):
            i_ = i % n
            s = s0 + 0.76 / turns * i / n
            P.append(at(ang[i_], rim[i_] * s))
        P = np.array(P)
        # the thread sags a little between two spokes, and carries drops
        for i in range(n):
            m = (P[i] + P[i + 1]) / 2 + (c0 - (P[i] + P[i + 1]) / 2) * 0.012
            b.stem(np.array([P[i], m, P[i + 1]]), 0.0000075, thread, 3, 0)
            L = np.linalg.norm(P[i + 1] - P[i])
            for u in np.arange(0.00025, L, 0.00042):
                q = P[i] + (P[i + 1] - P[i]) * u / L
                b.ball(q, 0.000021, thread, (0, 0, 1), 0, 2, 4)
    for q in np.linspace(0.05, 0.16, 5):
        P = np.array([at(a, R * q) for a in np.append(ang, ang[0])])
        b.stem(P, 0.0000075, thread, 3, 0)
    silk = k.plain("silk", tuple(thread), 0.25, 0.0, Coat_Weight=0.6)
    k.mesh("web", np.concatenate(b.v), b.f, silk)


def blade(P, w, side, c1, c2, seed=0, keel=0.35, across=15, teeth=True):
    """A leaf seen from close by: its veins run side by side, and it has fine teeth along the edges."""
    P = k.spline(np.asarray(P, float), 14)
    n = len(P)
    T = unit(np.gradient(P, axis=0))
    S = unit(np.asarray(side, float) - T * (T @ np.asarray(side, float))[:, None])
    N = np.cross(S, T)
    t = np.linspace(0, 1, n)
    w = np.interp(t, np.linspace(0, 1, len(w)), w)
    u = np.linspace(-1, 1, across)
    V = (
        P[:, None]
        + S[:, None] * (u[None] * w[:, None] / 2)[..., None]
        + N[:, None] * ((np.abs(u)[None] ** 1.2 * keel + 0.030 * np.cos(u[None] * 23)) * w[:, None] / 2)[..., None]
    )
    v = 0.5 + 0.5 * np.cos(u * 23)
    c = p.lin(c1)[None, None] * (1 - v[None, :, None]) + p.lin(c2)[None, None] * v[None, :, None]
    mid = smooth(np.abs(u), 0.10, 0.02)[None, :, None]
    c = c * (1 - 0.6 * mid) + p.lin("#c9d489") * 0.6 * mid
    spots = smooth(fbm(t[:, None] * 40 + seed, u[None] * 1.5, 3, 3), 0.25, 0.45)[..., None]
    c = np.broadcast_to(c, V.shape) * (1 - 0.35 * spots) + p.lin("#8a6a35") * 0.35 * spots
    from land import grid_mesh

    q = mats.plants()[p.LEAF]
    grid_mesh("leaf blade", V, across, n, q, c)
    if not teeth:
        return P, S, N
    b = p.B()
    many = int(np.linalg.norm(np.diff(P, axis=0), axis=1).sum() / 0.00022)
    for i in range(many):
        a = i / many * (n - 1)
        j = int(a)
        f = a - j
        for s in (0, across - 1):
            e = V[j, s] * (1 - f) + V[j + 1, s] * f
            o = unit(V[j, s] - V[j, across // 2])
            b.stem(np.array([e, e + (o * 0.55 + T[j] * 0.8) * 0.000075]), [0.000020, 0.000004], p.lin("#a9bd62"), 3, 0)
    mats.place(mats.build("teeth", b), (0, 0, 0))
    return P, S, N


WINDOW = (47.0, 18.8)  # millimeters across and up


def scene(x0, z0, y0=-0.05):
    """Leaves with four kinds of small animals, in the window round (x0, z0). Gives the places of the animals in the
    window, as parts of its width and height."""
    c = np.array([x0, y0, z0]) - np.array([3.0, 0, -0.5]) * MM
    at = lambda *P: c + np.array(P, float) * MM  # millimeters: right, away, up
    tilt = lambda deg: np.array([0, math.cos(math.radians(deg)), math.sin(math.radians(deg))])
    named = {}

    def stand(line, t, off, back=False):
        """A place on a leaf: where, which way along the leaf, and away from it."""
        P, S, N = line
        i = t * (len(P) - 1)
        j = int(min(i, len(P) - 2))
        f = i - j
        q = P[j] * (1 - f) + P[j + 1] * f
        d = unit(P[j + 1] - P[j])
        n = N[j] if N[j][2] > 0 else -N[j]
        return q + n * off * MM, (-d if back else d), n

    def note(name, q):
        d = (q - [x0, y0, z0]) / MM
        named[name] = [round(float(0.5 + d[0] / WINDOW[0]), 4), round(float(0.5 - d[2] / WINDOW[1]), 4)]

    # the long sedge leaf in the middle
    main = blade(
        [at(-9, 3, -24), at(-5.5, 1.5, -12), at(1, 0, -2.5), at(12, 0, 3.4), at(26, 1, 5.4), at(44, 3, 4.0)],
        np.array([3.4, 4.0, 4.2, 4.0, 3.4, 2.8]) * MM,
        tilt(38),
        "#5f8a2a",
        "#8fb04a",
        1,
    )
    q, d, n = stand(main, 0.545, 0.35, True)
    hopper(Put(q, d, n, 0.96), "green", 1)
    note("leafhopper", q + n * 1.4 * MM)
    q, d, n = stand(main, 0.735, 0.35)
    hopper(Put(q, d, n, 0.76), "straw", 3)
    note("leafhopper 2", q + n * MM)
    q, d, n = stand(main, 0.350, 0.35)
    planthopper(Put(q, d, n, 0.98), 4)
    note("planthopper", q + n * MM)
    # a broad leaf from the left, with the fly
    broad = blade(
        [at(-39.5, 6, -1.0), at(-26.5, 3, 1.4), at(-16, 0, 1.5), at(-7.8, -1, -0.6), at(-2.9, -1, -3.6)],
        np.array([9.0, 9.8, 9.2, 6.6, 0.5]) * MM,
        tilt(30),
        "#4c7f34",
        "#7aa352",
        5,
        0.10,
        25,
        False,
    )
    q, d, n = stand(broad, 0.585, 0.50)
    fly(Put(q, d, n, 0.95), 6)
    note("fly", q + n * 2.4 * MM)
    # leaves and stems behind, each a little softer
    far = blade(
        [at(-25, 12, -26), at(-22, 11, -8), at(-16, 12, 8), at(-6, 14, 22)],
        np.array([3.4, 3.6, 3.2, 2.6]) * MM,
        unit([0.9, 0.35, 0]),
        "#5c8428",
        "#86a645",
        2,
    )
    q, d, n = stand(far, 0.66, 0.2)
    hopper(Put(q + np.array([0, -0.6, 0]) * MM, d, np.array([-0.35, -0.9, 0.1]), 0.80), "brown", 5)
    blade(
        [at(27, 7, -26), at(24.0, 6, -8), at(23, 6, 6), at(24, 8, 24)],
        np.array([2.4, 2.4, 2.2, 1.8]) * MM,
        unit([0.85, 0.5, 0]),
        "#6d8a2e",
        "#99ab4c",
        3,
    )
    blade(
        [at(8, 26, -30), at(7, 24, -8), at(3, 24, 12), at(-5, 26, 26)],
        np.array([3.2, 3.4, 3.2, 2.4]) * MM,
        unit([0.8, 0.6, 0]),
        "#567d2a",
        "#7f9f45",
        4,
    )
    # the web between the stem at the right and the leaf in the middle
    a = math.radians(24)
    X, Y = np.array([math.cos(a), math.sin(a), 0]), np.array([0.05, -0.16, 0.985])
    X, Y = unit(X), unit(Y - X * (Y @ X))
    hub = at(15.4, 4.5, -4.6)
    web(
        hub,
        X,
        Y,
        0.0150,
        [
            at(23.3, 6, 11.0),
            at(24.2, 6, -10.5),
            at(1.0, 1.4, -2.6),
            at(18.0, 0.4, 4.4),
            at(7.0, 9, -24),
            at(21, 9, -24),
        ],
        3,
    )
    n = unit(np.cross(X, Y))
    n = n if n[1] < 0 else -n
    spider(Put(hub + n * 0.12 * MM, -Y + X * 0.12, n, 0.80), 9)
    note("orbweaver", hub)
    return named
