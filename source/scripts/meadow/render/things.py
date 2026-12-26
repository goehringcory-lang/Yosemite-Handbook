"""What stands and lives in the meadow: two monitoring wells, a stump, the owl, the vole, the gopher and its mound."""

import math

import numpy as np

import beasts
import kit3d as k
import land as L
import mats
import plants as p
from kit_np import fbm, smooth

STUMP = (2.36, 0.40)
PERCH = 0.62  # how high the owl sits
VOLE = (0.80, -0.004)
GOPHER = (3.13, 0.205)  # x, depth


def ground(x, y):
    return float(L.height(x, y))


def half_pipe(x, r0, r1, z0, z1, y, mat, n=30, m=220, slots=None):
    """The back half of a pipe that was cut lengthwise."""
    a = np.linspace(0.0, math.pi, n)
    z = np.linspace(z0, z1, m)
    A, Z = np.meshgrid(a, z)
    V, F, _k0 = [], [], 0
    for r in (r0, r1):
        V.append(np.stack([x + r * np.cos(A), y + r * np.sin(A), Z], -1).reshape(-1, 3))
    V = np.concatenate(V)
    i = np.arange(n * m).reshape(m, n)
    q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    F = [q, q[:, ::-1] + n * m]
    for e in (0, n - 1):  # the cut edges
        F.append(np.stack([i[:-1, e], i[1:, e], i[1:, e] + n * m, i[:-1, e] + n * m], -1))
    for e in (0, m - 1):
        F.append(np.stack([i[e, :-1], i[e, 1:], i[e, 1:] + n * m, i[e, :-1] + n * m], -1))
    return k.mesh("pipe", V, np.concatenate(F), mat)


def wells():
    q = k.Nodes("pvc")
    w = q.at("Object")
    s = q.n("SeparateXYZ")
    q.put(w, s.inputs[0])
    z = s.outputs[2]
    # thin slots let the water in, below the first foot
    line = q.math("LESS_THAN", q.math("FRACT", q.math("MULTIPLY", z, 62.0)), 0.20)
    line = q.math("MULTIPLY", line, q.math("LESS_THAN", z, -0.22))
    c = q.mix(q.math("MULTIPLY", line, 0.85), (0.80, 0.80, 0.77), (0.10, 0.09, 0.08))
    c = q.mix(q.math("MULTIPLY", q.ramp(q.noise(w, 30, 4), 0.45, 0.75), 0.35), c, (0.42, 0.33, 0.22))
    pvc = q.done(c, 0.35)
    cap = k.plain("cap", (0.72, 0.72, 0.70), 0.4)
    for name, x in L.WELLS.items():
        g = ground(x, 0.0)
        half_pipe(x, 0.0215, 0.0265, g - 1.40, g + 0.20, -0.030, pvc)
        v, f = k.turned([(0, 0.0), (0.031, 0.0), (0.031, 0.034), (0.026, 0.040), (0, 0.040)], 36)
        k.mesh("cap", v + [x, -0.030, g + 0.185], f, cap)
        # the bottom plug
        v, f = k.turned([(0, 0.0), (0.028, 0.0), (0.028, 0.02), (0, 0.02)], 36)
        k.mesh("plug", v + [x, -0.030, g - 1.42], f, cap)
        if True:  # hidden in the dry picture
            a = np.linspace(0, math.pi, 24)
            q = k.Nodes("well water")
            m = q.done(p.lin("#2f7fb8"), 0.04, None, 0.0, Coat_Weight=1.0, Coat_Roughness=0.02)
            z0, z1 = g - 1.39, g + 0.17
            V = [(x + 0.0212 * math.cos(b), -0.029 + 0.004 * math.sin(b), z) for z in (z0, z1) for b in a]
            k.mesh("water in the well", V, [(i, i + 1, 24 + i + 1, 24 + i) for i in range(23)], m)


def stump():
    """What is left of a lodgepole pine that broke: gray, split, and jagged at the back."""
    x, y = STUMP
    g = ground(x, y)
    n, m = 420, 210
    a = np.arange(n) / n * 2 * math.pi
    t = np.linspace(0, 1, m)
    A, T = np.meshgrid(a, t)
    ca, sa = np.cos(A), np.sin(A)
    back = smooth(sa * 0.9 + ca * 0.45, 0.10, 0.75)  # the side away from the owl's toes stands higher
    edge = (
        PERCH
        - 0.010
        + 0.012 * fbm(ca * 3, sa * 3, 72, 3)
        + back * (0.07 + 0.16 * np.clip(fbm(A * 6.5, 0 * A + 2, 73, 3) + 0.15, 0, 1))
    )
    Z = T * edge
    flare = np.exp(-Z / 0.085)
    lobes = 0.5 + 0.5 * np.cos(A * 5 + 1.1 + 0.8 * np.sin(A * 2))
    R = 0.118 * (1 + flare * (0.35 + 0.75 * lobes)) * (1 - 0.13 * np.minimum(Z / PERCH, 1.2))
    crack = np.abs(fbm(A * 4.6, Z * 0.9, 74, 3))
    R = R * (
        1 - 0.15 * smooth(crack, 0.050, 0.0) + 0.07 * fbm(A * 2.0, Z * 2.2, 75, 3) + 0.018 * fbm(A * 24, Z * 3.5, 76, 2)
    )
    R = R * (1 - 0.55 * smooth(T, 0.90, 1.0) * back)  # splinters are thin
    V = np.stack([x + R * ca + 0.05 * Z, y + R * sa, g - 0.03 + Z], -1).reshape(-1, 3)
    i = np.arange(n * m).reshape(m, n)
    F = np.stack([i[:-1], np.roll(i[:-1], -1, 1), np.roll(i[1:], -1, 1), i[1:]], -1).reshape(-1, 4)
    q = k.Nodes("old wood")
    w = q.at("Object", (1, 1, 0.055))
    f1 = q.noise(w, 95, 6, 0.62)
    col = q.mix(q.ramp(f1, 0.33, 0.62), p.lin("#4d463e"), p.lin("#b7ac9b"))
    warm = q.ramp(q.noise(q.at("Object", (1, 1, 0.22)), 8, 4), 0.50, 0.70)
    col = q.mix(warm, col, q.mix(q.ramp(f1, 0.3, 0.6), p.lin("#3d2a1c"), p.lin("#94683f")))
    lichen = q.math("MULTIPLY", q.ramp(q.noise(q.at("Object"), 30, 5), 0.62, 0.66), 0.85)
    col = q.mix(lichen, col, p.lin("#a3ab42"))
    wood = q.done(col, 0.9, q.bump(f1, 1.0, 0.010))
    k.mesh("stump", V, F, wood)
    # the broken surface that the owl holds on to
    u = np.linspace(0, 1, 26)
    rr, aa = np.meshgrid(u, a)
    zz = (
        PERCH
        - 0.022
        + 0.020 * fbm(rr * np.cos(aa) * 5, rr * np.sin(aa) * 5, 77, 4)
        + 0.03 * smooth(np.sin(aa) * rr, 0.2, 0.9)
    )
    top = 0.098 * rr
    P_ = np.stack([x + top * np.cos(aa) + 0.05 * PERCH, y + top * np.sin(aa), g - 0.03 + zz], -1)
    i = np.arange(n * 26).reshape(n, 26)
    F = np.stack([i[:, :-1], i[:, 1:], np.roll(i, -1, 0)[:, 1:], np.roll(i, -1, 0)[:, :-1]], -1).reshape(-1, 4)
    k.mesh("stump top", P_.reshape(-1, 3), F, wood)
    # two dead branch stubs
    for z, an, l_ in ((0.40, 3.5, 0.11), (0.25, 5.9, 0.07)):
        d = np.array([math.cos(an), math.sin(an), 0.25])
        c0 = np.array([x + 0.02, y, g + z])
        v, f = k.tube(
            k.spline([c0 + d * 0.08, c0 + d * (0.10 + l_ * 0.5), c0 + d * (0.10 + l_) + [0, 0, 0.012]], 6),
            np.linspace(0.016, 0.006, 13),
            12,
        )
        k.mesh("stub", v, f, wood)
    return g


def mound(r):
    """Fresh soil that the gopher pushed out."""
    x, y = 3.16, 0.27
    n = 150
    u = np.linspace(-1, 1, n)
    X, Y = np.meshgrid(u, u)
    rho = np.hypot(X, Y)
    h = 0.105 * np.clip(1 - rho**1.6, 0, 1) * (1 + 0.45 * fbm(X * 3.2, Y * 3.2, 78, 4)) + 0.012 * fbm(
        X * 11, Y * 11, 79, 3
    ) * (rho < 1)
    px, py = x + X * 0.30, y + Y * 0.23
    Z = L.height(px, py) + h - 0.012 * (rho > 0.97)
    C = np.broadcast_to(p.lin("#6a5038"), (n, n, 3)) * (1 + 0.5 * fbm(X * 9, Y * 9, 70, 3))[..., None]
    soil = L.soil_material()
    L.grid_mesh("mound", np.stack([px, py, Z], -1), n, n, soil, C)
    b = p.B()
    for i in range(420):
        q, rr = r.uniform(0, 6.283), math.sqrt(r.random()) * 1.12
        a, c = x + 0.30 * rr * math.cos(q), y + 0.23 * rr * math.sin(q)
        z = float(L.height(a, c)) + 0.105 * max(0, 1 - rr**1.6)
        s = 10 ** r.uniform(-2.7, -1.85)
        b.ball(
            (a, c, z + s * 0.4),
            (s, s * r.uniform(0.6, 1.0)),
            p.lin("#6a5038") * r.uniform(0.6, 1.25),
            r.normal(0, 1, 3),
            2,
            3,
            6,
        )
    mats.place(mats.build("clods", b), (0, 0, 0))


def nest(r):
    """A ball of dry leaves in the hollow under the runway, open in front."""
    b = p.B()
    x, d = 0.78, 0.085
    c0 = np.array([x, 0.052, ground(x, 0.0) - d - 0.004])
    for i in range(900):
        axis = p.unit(r.normal(0, 1, 3) * [0.5, 1.0, 0.6])
        u, v, _ = p.frame(axis)
        a = r.uniform(0, 6.283)
        q = a + np.linspace(0, r.uniform(0.5, 1.5), 8)
        R = r.uniform(0.62, 1.0)
        P = (u[None] * np.cos(q)[:, None] + v[None] * np.sin(q)[:, None]) * [0.072 * R, 0.045 * R, 0.031 * R]
        if P[:, 1].min() < -0.028 and abs(P[:, 0]).min() < 0.030:
            continue  # the way in
        c = p.lin(["#b59a62", "#8f7443", "#d2bd88", "#6f5a35"][r.integers(4)])
        b.ribbon(
            P + c0 + r.normal(0, 0.0012, P.shape), 0.0015, r.normal(0, 1, 3), c * r.uniform(0.6, 1.15), 0.2, p.WOOD
        )
    mats.place(mats.build("nest", b), (0, 0, 0))


def runway(r):
    """A path of the voles: the grass is bent over it, and cut stems lie on it."""
    b = p.B()
    for i in range(150):
        x = r.uniform(0.56, 1.06)
        y = r.uniform(0.075, 0.12)
        g = ground(x, y)
        l_ = r.uniform(0.10, 0.17)
        P = p.arc((x, y, g), -math.pi / 2 + r.normal(0, 0.5), l_, r.uniform(-0.1, 0.35), r.uniform(0.9, 1.7), 9)
        t = np.linspace(0, 1, 9)
        c = p.GREEN["holm"] if r.random() < 0.6 else p.GREEN["pale"]
        b.ribbon(
            P,
            0.0032 * np.clip((1 - t) * 3, 0.05, 1),
            p.across(-math.pi / 2),
            p.shade(*c, 9) * r.uniform(0.8, 1.2),
            0.35,
        )
    for i in range(60):
        x, y = r.uniform(0.58, 1.04), r.uniform(0.0, 0.05)
        a = r.uniform(0, 6.283)
        P = (
            np.array([x, y, ground(x, y) + 0.003])
            + np.array([math.cos(a), math.sin(a) * 0.4, 0]) * np.linspace(0, r.uniform(0.01, 0.045), 4)[:, None]
        )
        b.ribbon(P, 0.0026, p.across(a), p.GREEN["holm"][0] * r.uniform(0.9, 1.4), 0.2)
    mats.place(mats.build("runway", b), (0, 0, 0))


def buried():
    """An old log in the peat, seen from its end, and bits of charcoal."""
    x, d = -2.72, 1.06
    g = ground(x, 0.0)
    q = k.Nodes("log")
    w = q.at("Object")
    s = q.n("SeparateXYZ")
    q.put(w, s.inputs[0])
    n = q.noise(w, 14, 3)
    rad = q.math(
        "ADD",
        q.math(
            "SQRT",
            q.math(
                "ADD", q.math("POWER", s.outputs[0], 2.0), q.math("POWER", q.math("MULTIPLY", s.outputs[2], 1.25), 2.0)
            ),
        ),
        q.math("MULTIPLY", n, 0.010),
    )
    ring = q.math("SINE", q.math("MULTIPLY", rad, 1150.0))
    c = q.mix(q.ramp(ring, -0.4, 0.7), p.lin("#4a2f1d"), p.lin("#8a6240"))
    c = q.mix(q.ramp(rad, 0.055, 0.066), c, p.lin("#2a1a11"))
    wood = q.done(c, 0.7, q.bump(ring, 0.25, 0.002))
    m, nn = 72, 14
    a = np.arange(m) / m * 2 * math.pi
    V, F = [], []
    for i, rr in enumerate(np.linspace(0, 1, nn)):
        e = rr * 0.068 * (1 + 0.07 * np.cos(2 * a + 0.4) + 0.03 * np.cos(5 * a))
        V.append(
            np.stack(
                [e * np.cos(a), np.where(rr > 0.96, 0.02, -0.010) + 0.002 * np.cos(7 * a) * rr, e * np.sin(a) * 0.82],
                -1,
            )
        )
    V = np.concatenate(V)
    F = [
        (i * m + j, (i + 1) * m + j, (i + 1) * m + (j + 1) % m, i * m + (j + 1) % m)
        for i in range(nn - 1)
        for j in range(m)
    ]
    o = k.mesh("log", V, F, wood)
    o.location = (x, 0.004, g - d)
    r = np.random.default_rng(31)
    b = p.B()
    for i in range(260):
        if r.random() < 0.55:  # a layer in the fen, below the pale band
            x_, d_ = r.uniform(-4.4, -0.9), 0.93 + r.normal(0, 0.022)
        else:
            x_, d_ = r.uniform(0.7, 4.6), 0.60 + r.normal(0, 0.05)
        if any(abs(x_ - w_) < 0.04 for w_ in L.WELLS.values()):
            continue
        s_ = 10 ** r.uniform(-2.75, -2.05)
        z = ground(x_, 0.0) - d_
        b.ball(
            (x_, -0.004, z),
            (s_, s_ * r.uniform(1.0, 2.2)),
            p.lin("#0d0c0c"),
            (r.normal(), 0.1, r.normal() * 0.4),
            3,
            2,
            5,
        )
    mats.place(mats.build("charcoal", b), (0, 0, 0))


def build(only):
    r = np.random.default_rng(77)
    if "wells" in only:
        wells()
        buried()
    if "animals" in only:
        g = stump()
        mound(r)
        nest(r)
        runway(r)
        beasts.owl((STUMP[0] + 0.028, STUMP[1] - 0.040, g + PERCH - 0.040), -16, (-20, 22, 5))
        beasts.vole((VOLE[0], VOLE[1] + 0.018, ground(*VOLE) + 0.004), 10)
        x, d = GOPHER
        beasts.gopher((x + 0.02, 0.022, ground(x, 0.0) - d - 0.046), 8)
