"""Plants of Sierra Nevada wetlands as meshes, in meters. Every maker gives a B: points, faces, a color for each point
and a material for each face. The kinds and how much ground they cover come from the wetland data."""

import math

import numpy as np

UP = np.array([0, 0, 1.0])
LEAF, PETAL, WOOD, DARK = 0, 1, 2, 3


def lin(h):
    c = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return np.array([q / 12.92 if q <= 0.04045 else ((q + 0.055) / 1.055) ** 2.4 for q in c])


def unit(v):
    v = np.asarray(v, float)
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


class B:
    """Collects the pieces of one plant."""

    def __init__(self):
        self.v, self.f, self.c, self.m, self.n = [], [], [], [], 0

    def add(self, v, f, c, m=LEAF):
        v = np.asarray(v, float)
        c = np.broadcast_to(np.asarray(c, float), (len(v), 3))
        self.v.append(v)
        self.c.append(c)
        self.f += [tuple(i + self.n for i in q) for q in f]
        self.m += [m] * len(f)
        self.n += len(v)
        return self

    def join(self, other, at=(0, 0, 0), R=None, scale=1.0):
        v = np.concatenate(other.v) * scale
        if R is not None:
            v = v @ np.asarray(R).T
        self.v.append(v + at)
        self.c.append(np.concatenate(other.c))
        self.f += [tuple(i + self.n for i in q) for q in other.f]
        self.m += other.m
        self.n += len(v)
        return self

    def arrays(self):
        return np.concatenate(self.v), self.f, np.concatenate(self.c), self.m

    # ---------- pieces
    def ribbon(self, P, w, side, c, fold=0.25, m=LEAF):
        """A leaf along the line P. w: its width at each point, side: which way it is wide, fold: how deep its keel is."""
        P = np.asarray(P, float)
        n = len(P)
        T = unit(np.gradient(P, axis=0))
        S = np.broadcast_to(np.asarray(side, float), P.shape)
        S = unit(S - T * (S * T).sum(1, keepdims=True))
        N = np.cross(S, T)
        w = np.broadcast_to(np.asarray(w, float), (n,))[:, None] / 2
        v = np.stack([P - S * w + N * w * fold, P, P + S * w + N * w * fold], 1).reshape(-1, 3)
        c = np.asarray(c, float)
        if c.ndim == 2:
            c = np.repeat(c, 3, 0)
        f = []
        for i in range(n - 1):
            a, b = i * 3, i * 3 + 3
            f += [(a, a + 1, b + 1, b), (a + 1, a + 2, b + 2, b + 1)]
        return self.add(v, f, c, m)

    def stem(self, P, r, c, n=5, m=LEAF):
        P = np.asarray(P, float)
        T = unit(np.gradient(P, axis=0))
        u = np.array([1.0, 0, 0]) if abs(T[0][0]) < 0.8 else np.array([0, 1.0, 0])
        N = unit(np.cross(T, u))
        Q = np.cross(T, N)
        r = np.broadcast_to(np.asarray(r, float), (len(P),))[:, None, None]
        a = np.arange(n) / n * 2 * math.pi
        ring = N[:, None] * np.cos(a)[None, :, None] + Q[:, None] * np.sin(a)[None, :, None]
        v = (P[:, None] + ring * r).reshape(-1, 3)
        c = np.asarray(c, float)
        if c.ndim == 2:
            c = np.repeat(c, n, 0)
        f = [
            (i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j)
            for i in range(len(P) - 1)
            for j in range(n)
        ]
        return self.add(v, f, c, m)

    def ball(self, at, r, c, axis=UP, m=LEAF, rings=4, n=7, c2=None):
        """An egg along `axis`. r: (across, along)"""
        r = (r, r) if np.isscalar(r) else r
        axis = unit(axis)
        u = np.array([1.0, 0, 0]) if abs(axis[0]) < 0.8 else np.array([0, 1.0, 0])
        X = unit(np.cross(axis, u))
        Y = np.cross(axis, X)
        t = np.linspace(0, math.pi, rings + 2)[1:-1]
        a = np.arange(n) / n * 2 * math.pi
        v = [np.asarray(at) - axis * r[1]]
        for q in t:
            v += list(
                np.asarray(at)
                - axis * r[1] * math.cos(q)
                + (X[None] * np.cos(a)[:, None] + Y[None] * np.sin(a)[:, None]) * r[0] * math.sin(q)
            )
        v.append(np.asarray(at) + axis * r[1])
        f = [(0, 1 + (j + 1) % n, 1 + j) for j in range(n)]
        for i in range(rings - 1):
            f += [
                (1 + i * n + j, 1 + i * n + (j + 1) % n, 1 + (i + 1) * n + (j + 1) % n, 1 + (i + 1) * n + j)
                for j in range(n)
            ]
        e = len(v) - 1
        f += [(e, 1 + (rings - 1) * n + j, 1 + (rings - 1) * n + (j + 1) % n) for j in range(n)]
        if c2 is not None:
            h = np.linspace(0, 1, rings + 2)
            c = np.array([c] + [np.asarray(c) * (1 - q) + np.asarray(c2) * q for q in h[1:-1] for _ in range(n)] + [c2])
        return self.add(v, f, c, m)


def arc(at, out, L, up0, bend, n=8, power=1.4, sway=0.0, r=None):
    """A line that leaves `at` steeply and bends over toward the direction `out` (an angle). up0: its first angle from
    upright, bend: how far it turns on its way, both in radians."""
    t = np.linspace(0, 1, n)
    th = up0 + bend * t**power
    a = out + (sway * t**1.5 if sway else 0)
    d = np.stack([np.sin(th) * np.cos(a), np.sin(th) * np.sin(a), np.cos(th)], -1)
    P = np.zeros((n, 3))
    P[1:] = np.cumsum((d[:-1] + d[1:]) / 2 * (L / (n - 1)), 0)
    return P + at


def across(a):
    return np.array([-math.sin(a), math.cos(a), 0.0])


def shade(base, tip, n, dark=0.45, upto=0.35):
    """Colors along a leaf: dark near the ground, its own color, and the tip."""
    t = np.linspace(0, 1, n)[:, None]
    c = np.asarray(base) * (1 - t) + np.asarray(tip) * t
    return c * (dark + (1 - dark) * smooth(t / upto))


GREEN = {
    "holm": (lin("#5f7f4a"), lin("#8c9c55")),
    "inflated": (lin("#7c9a3e"), lin("#b2b85a")),
    "rush": (lin("#5d8a3a"), lin("#87a24a")),
    "spike": (lin("#6b8f3e"), lin("#93a552")),
    "leaf": (lin("#5a8a3c"), lin("#79a34a")),
    "pale": (lin("#86a35a"), lin("#c2b872")),
    "straw": (lin("#a58f5e"), lin("#d6c08a")),
}


def blades(b, r, n, L, w, color, spread=0.02, lean=(0.05, 0.5), bend=(0.2, 1.3), dead=0.12, seg=8, fold=0.35):
    for i in range(n):
        a = r.uniform(0, 2 * math.pi)
        l_ = r.uniform(*L)
        at = np.array([math.cos(a), math.sin(a), 0]) * spread * math.sqrt(r.random())
        d = a + r.normal(0, 0.5)
        P = arc(at, d, l_, r.uniform(*lean), r.uniform(*bend), seg, sway=r.normal(0, 0.35))
        t = np.linspace(0, 1, seg)
        wide = r.uniform(*w) * (0.75 + 0.25 * np.minimum(1, t * 5)) * np.clip((1 - t) * 3.2, 0.04, 1) ** 0.75
        g = GREEN["straw"] if r.random() < dead else GREEN[color]
        k = r.uniform(0.82, 1.18)
        b.ribbon(P, wide, across(d) + r.normal(0, 0.25, 3), shade(g[0] * k, g[1] * k, seg), fold)


def spike(b, r, at, axis, L, R, c, c2, n):
    """The flower spike of a sedge: scales round an axis."""
    axis = unit(axis)
    u = unit(np.cross(axis, [0.3, 0.9, 0.1]))
    q = np.cross(axis, u)
    b.ball(at + axis * L / 2, (R * 0.62, L * 0.5), c, axis, DARK, 4, 6)
    for i in range(n):
        t = (i + 0.5) / n
        a = i * 2.39996
        o = u * math.cos(a) + q * math.sin(a)
        rr = R * math.sin(math.pi * (0.12 + 0.80 * t)) ** 0.6
        p = at + axis * L * t + o * rr * 0.62
        d = unit(axis * 0.9 + o * 0.75)
        b.ball(p, (R * 0.27, R * 0.55), c if r.random() < 0.6 else c2, d, DARK if r.random() < 0.6 else LEAF, 2, 5)


def holm(seed, tall=1.0, heads=2):
    """Holm's Rocky Mountain sedge: blue-green tufts, short black spikes."""
    r, b = np.random.default_rng(seed), B()
    blades(b, r, r.integers(16, 26), (0.09 * tall, 0.20 * tall), (0.0026, 0.0040), "holm", 0.022)
    for i in range(r.integers(0, heads + 1)):
        a = r.uniform(0, 6.283)
        L = r.uniform(0.17, 0.27) * tall
        P = arc([r.normal(0, 0.008), r.normal(0, 0.008), 0], a, L, r.uniform(0.02, 0.15), r.uniform(0.05, 0.4), 8)
        b.stem(P, np.linspace(0.0010, 0.0007, 8), shade(*GREEN["holm"], 8), 5)
        d = unit(P[-1] - P[-2])
        for j in range(r.integers(3, 6)):
            s = L * 0.035 * j
            o = across(r.uniform(0, 6.283))
            spike(
                b,
                r,
                P[-1] - d * s + o * 0.0015,
                d + o * 0.35 * (j > 0),
                r.uniform(0.010, 0.016),
                0.0031,
                lin("#2f2426"),
                lin("#6b7442"),
                26,
            )
    return b


def inflated(seed):
    """Inflated sedge: tall, with fat straw-green spikes."""
    r, b = np.random.default_rng(seed), B()
    blades(
        b, r, r.integers(8, 14), (0.24, 0.46), (0.0034, 0.0052), "inflated", 0.018, (0.03, 0.25), (0.15, 0.9), 0.1, 10
    )
    for i in range(r.integers(1, 3)):
        a = r.uniform(0, 6.283)
        L = r.uniform(0.32, 0.44)
        P = arc([0, 0, 0], a, L, r.uniform(0.02, 0.10), r.uniform(0.1, 0.4), 9)
        b.stem(P, 0.0012, shade(*GREEN["inflated"], 9), 5)
        for j in range(r.integers(2, 4)):
            s = 0.05 * j + 0.03
            p = P[-1] - unit(P[-1] - P[-2]) * s
            o = across(r.uniform(0, 6.283))
            spike(b, r, p, UP + o * 0.5, r.uniform(0.028, 0.042), 0.0050, lin("#a8a04e"), lin("#8d8a3a"), 60)
    return b


def spikerush(seed):
    """Few-flowered spikerush: thin stems without leaves, one small brown spikelet at the top."""
    r, b = np.random.default_rng(seed), B()
    for i in range(r.integers(16, 34)):
        a = r.uniform(0, 6.283)
        at = np.array([math.cos(a), math.sin(a), 0]) * 0.030 * math.sqrt(r.random())
        L = r.uniform(0.07, 0.17)
        P = arc(at, a + r.normal(0, 1), L, r.uniform(0, 0.25), r.uniform(0, 0.5), 6)
        k = r.uniform(0.85, 1.15)
        b.stem(P, np.linspace(0.00055, 0.00042, 6), shade(GREEN["spike"][0] * k, GREEN["spike"][1] * k, 6), 4)
        if r.random() < 0.75:
            b.ball(P[-1], (0.0012, 0.0028), lin("#4b3521"), P[-1] - P[-2], DARK, 3, 5, lin("#8a6a3c"))
    return b


def rush(seed):
    """Mertens' rush: one round, dark brown head on a stem."""
    r, b = np.random.default_rng(seed), B()
    blades(b, r, r.integers(8, 13), (0.07, 0.15), (0.0014, 0.0022), "rush", 0.018)
    for i in range(r.integers(2, 5)):
        a = r.uniform(0, 6.283)
        P = arc([r.normal(0, 0.01), r.normal(0, 0.01), 0], a, r.uniform(0.13, 0.22), 0.05, r.uniform(0.05, 0.4), 7)
        b.stem(P, 0.0008, shade(*GREEN["rush"], 7), 5)
        h = P[-1] + [0, 0, 0.003]
        for j in range(34):
            d = unit(r.normal(0, 1, 3) + [0, 0, 0.3])
            b.ball(
                h + d * 0.0038, (0.0009, 0.0024), lin("#2e1d16") * r.uniform(0.8, 1.5), d, DARK, 2, 4, lin("#5e4028")
            )
        d = unit(P[-1] - P[-2])
        b.ribbon(arc(h, a, 0.026, 0.3, 0.4, 4), [0.0014, 0.0013, 0.001, 0.0003], across(a), GREEN["rush"][0])
    return b


def muhly(seed):
    """Pull-up muhly: a small, fine grass."""
    r, b = np.random.default_rng(seed), B()
    for i in range(r.integers(18, 30)):
        a = r.uniform(0, 6.283)
        at = np.array([math.cos(a), math.sin(a), 0]) * 0.03 * math.sqrt(r.random())
        P = arc(at, a + r.normal(0, 0.8), r.uniform(0.04, 0.11), r.uniform(0.1, 0.6), r.uniform(-0.3, 0.5), 5)
        g = GREEN["leaf"] if r.random() < 0.7 else GREEN["pale"]
        b.ribbon(P, np.array([1, 1, 0.9, 0.6, 0.1]) * 0.0012, across(a), shade(*g, 5))
        if r.random() < 0.4:
            for j in range(7):
                q = P[-1] - (P[-1] - P[-3]) * j / 9
                b.ball(q + r.normal(0, 0.0007, 3), (0.0005, 0.0013), lin("#7d7a4a"), UP, LEAF, 2, 4)
    return b


def hairgrass(seed):
    """Tufted hairgrass: a dense tuft and tall, airy panicles, silver and purple."""
    r, b = np.random.default_rng(seed), B()
    blades(b, r, r.integers(34, 50), (0.10, 0.24), (0.0012, 0.0021), "pale", 0.030, (0.05, 0.6), (0.2, 1.2), 0.22)
    for i in range(r.integers(3, 6)):
        a = r.uniform(0, 6.283)
        L = r.uniform(0.34, 0.52)
        P = arc([r.normal(0, 0.012), r.normal(0, 0.012), 0], a, L, r.uniform(0.02, 0.16), r.uniform(0.1, 0.5), 12)
        b.stem(P, np.linspace(0.0010, 0.0004, 12), shade(GREEN["pale"][0], lin("#b7a079"), 12), 4)
        top = 0.40
        for j in range(46):
            t = 1 - top * r.random() ** 0.8
            i0 = min(10, int(t * 11))
            q = P[i0] + (P[i0 + 1] - P[i0]) * (t * 11 - i0)
            d = r.uniform(0, 6.283)
            l_ = (1.02 - t) * L * r.uniform(0.25, 0.55) + 0.004
            C = arc(q, d, l_, r.uniform(0.5, 0.95), r.uniform(0, 0.5), 4)
            b.stem(C, 0.00016, lin("#a08f78"), 3)
            for m in range(3):
                e = C[-1 - (m > 1)] + r.normal(0, 0.0012, 3)
                b.ball(
                    e,
                    (0.0007, 0.0020),
                    lin("#8d7088") * r.uniform(0.8, 1.3),
                    C[-1] - C[-2],
                    PETAL,
                    2,
                    4,
                    lin("#d7c9a5"),
                )
    return b


def cotton(seed):
    """Fringed cottongrass: white tufts on thin stems."""
    r, b = np.random.default_rng(seed), B()
    blades(b, r, r.integers(8, 13), (0.09, 0.19), (0.0022, 0.0034), "leaf", 0.018)
    for i in range(r.integers(1, 4)):
        a = r.uniform(0, 6.283)
        P = arc([r.normal(0, 0.01), r.normal(0, 0.01), 0], a, r.uniform(0.17, 0.30), 0.05, r.uniform(0.05, 0.35), 8)
        b.stem(P, 0.0008, shade(*GREEN["leaf"], 8), 5)
        for j in range(230):
            d = unit(r.normal(0, 1, 3) * [1, 1, 0.8] + [0, 0, 0.45])
            L = r.uniform(0.007, 0.014)
            b.ribbon(
                np.array([P[-1], P[-1] + d * L * 0.5, P[-1] + d * L - [0, 0, 0.001]]),
                [0.0003, 0.0004, 0.0001],
                r.normal(0, 1, 3),
                lin("#f6f0e2"),
                0,
                PETAL,
            )
    return b


# ---------- flowers
def petal(b, at, out, normal, L, w, c, cup=0.0, n=5, tip=0.55, m=PETAL, c2=None, turnat=None):
    """One petal from `at` in the direction `out`, bent toward `normal` by cup (radians over its length).
    tip: where it is widest, 0 to 1. turnat: where the color c2 has taken over."""
    out, normal = unit(out), unit(normal)
    t = np.linspace(0, 1, n)
    th = cup * t
    d = out[None] * np.cos(th)[:, None] + normal[None] * np.sin(th)[:, None]
    P = np.zeros((n, 3))
    P[1:] = np.cumsum((d[:-1] + d[1:]) / 2 * L / (n - 1), 0)
    q = np.where(t < tip, (tip - t) / (tip * 1.06), (t - tip) / ((1 - tip) * 1.02))
    wide = w * np.clip(1 - q**2.0, 0.0, 1) ** 0.5 + 0.0002
    c = np.asarray(c, float)
    if c2 is not None:
        u = smooth(t / (turnat or 1.0))[:, None]
        c = c * (1 - u) + np.asarray(c2) * u
    b.ribbon(P + at, wide, np.cross(normal, out), c, 0.15, m)


def frame(n):
    n = unit(n)
    u = np.array([1.0, 0, 0]) if abs(n[0]) < 0.8 else np.array([0, 1.0, 0])
    x = unit(np.cross(n, u))
    return x, np.cross(n, x), n


def leaf(b, at, out, L, w, up0, bend, c, n=7, fold=0.3, m=LEAF, round_=0.8):
    P = arc(at, out, L, up0, bend, n)
    t = np.linspace(0, 1, n)
    wide = w * np.sin(np.clip(0.06 + 0.92 * t, 0, 1) ** round_ * math.pi) ** 0.8 + 0.0006 * (1 - t)
    b.ribbon(P, wide, across(out), c, fold, m)


def aster(seed, flowers=(1, 3)):
    """Alpine aster: narrow leaves near the ground, one purple head on each stem."""
    r, b = np.random.default_rng(seed), B()
    for i in range(r.integers(9, 15)):
        a = r.uniform(0, 6.283)
        k = r.uniform(0.85, 1.15)
        leaf(
            b,
            [0, 0, 0],
            a,
            r.uniform(0.04, 0.09),
            0.0042,
            r.uniform(0.3, 0.9),
            r.uniform(0, 0.7),
            shade(GREEN["leaf"][0] * k, GREEN["leaf"][1] * k, 7),
        )
    for i in range(r.integers(*flowers) if flowers[1] > flowers[0] else flowers[0]):
        a = r.uniform(0, 6.283)
        P = arc([0, 0, 0], a, r.uniform(0.09, 0.19), r.uniform(0.05, 0.35), r.uniform(-0.3, 0.2), 7)
        b.stem(P, 0.0011, shade(lin("#6d7a45"), lin("#7d6a5a"), 7), 5)
        x, y, n = frame(unit(P[-1] - P[-2]) + r.normal(0, 0.2, 3) + [-0.15, -0.55, 0])
        h = P[-1]
        b.ball(h, (0.0042, 0.0038), lin("#4d6a35"), n, LEAF, 3, 8)
        k = r.integers(20, 32)
        col = [lin("#a68bd0"), lin("#8f78c9"), lin("#b99bd6")][r.integers(3)]
        droop = r.uniform(-0.35, 0.25)
        for j in range(k):
            q = j / k * 6.283 + r.normal(0, 0.05)
            o = x * math.cos(q) + y * math.sin(q)
            petal(
                b,
                h + n * 0.0032 + o * 0.0035,
                o,
                n,
                r.uniform(0.0115, 0.0145),
                0.0026,
                col * r.uniform(0.85, 1.15),
                droop + r.normal(0, 0.12),
                6,
                0.6,
            )
        b.ball(h + n * 0.0032, (0.0046, 0.0022), lin("#d79a1d"), n, PETAL, 3, 10, lin("#f3c53a"))
        for j in range(40):
            q = j * 2.39996
            rr = 0.0043 * math.sqrt((j + 0.5) / 40)
            b.ball(
                h + n * (0.0050 - rr * 0.35) + (x * math.cos(q) + y * math.sin(q)) * rr,
                0.00055,
                lin("#e8b32c"),
                n,
                PETAL,
                2,
                4,
            )
    return b


def bistort(seed, heads=(1, 3)):
    """Western bistort: white bottlebrush heads on thin stems."""
    r, b = np.random.default_rng(seed), B()
    for i in range(r.integers(3, 6)):
        a = r.uniform(0, 6.283)
        leaf(
            b,
            [0, 0, 0],
            a,
            r.uniform(0.07, 0.13),
            0.011,
            r.uniform(0.2, 0.7),
            r.uniform(0.1, 0.8),
            shade(*GREEN["leaf"], 7),
        )
    for i in range(r.integers(*heads)):
        a = r.uniform(0, 6.283)
        P = arc(
            [r.normal(0, 0.006), r.normal(0, 0.006), 0],
            a,
            r.uniform(0.20, 0.34),
            r.uniform(0.02, 0.15),
            r.uniform(0, 0.25),
            9,
        )
        b.stem(P, 0.0009, shade(lin("#7a8a4a"), lin("#8a6e52"), 9), 5)
        x, y, n = frame(P[-1] - P[-2])
        L, R = r.uniform(0.020, 0.032), 0.0060
        k = int(L * 5200)
        for j in range(k):
            t = (j + 0.5) / k
            q = j * 2.39996
            o = x * math.cos(q) + y * math.sin(q)
            rr = R * math.sin(math.pi * (0.10 + 0.82 * t)) ** 0.5 * r.uniform(0.85, 1.12)
            p = P[-1] + n * L * (t - 0.15) + o * rr * 0.6
            c = lin("#f4efe4") * r.uniform(0.85, 1.0) if r.random() < 0.9 else lin("#e9c3bd")
            b.ball(p + o * rr * 0.35, (0.0011, 0.0016), c, o + n * 0.4, PETAL, 2, 5)
            if j % 3 == 0:
                e = p + o * rr * 0.75
                b.stem(np.array([e, e + unit(o + r.normal(0, 0.3, 3)) * 0.0022]), 0.00010, lin("#f4efe4"), 3, PETAL)
    return b


def buttercup(seed, flowers=(1, 4)):
    """Water plantain buttercup: smooth lance-shaped leaves, glossy yellow flowers."""
    r, b = np.random.default_rng(seed), B()
    for i in range(r.integers(6, 11)):
        a = r.uniform(0, 6.283)
        k = r.uniform(0.85, 1.15)
        leaf(
            b,
            [0, 0, 0],
            a,
            r.uniform(0.05, 0.10),
            r.uniform(0.008, 0.013),
            r.uniform(0.15, 0.8),
            r.uniform(0.1, 0.7),
            shade(lin("#4f8a35") * k, lin("#6fa345") * k, 7),
            7,
            0.22,
            LEAF,
            0.7,
        )
    for i in range(r.integers(*flowers)):
        a = r.uniform(0, 6.283)
        P = arc([0, 0, 0], a, r.uniform(0.08, 0.16), r.uniform(0.05, 0.4), r.uniform(-0.2, 0.3), 7)
        b.stem(P, 0.0011, shade(lin("#6d9444"), lin("#8aa650"), 7), 5)
        x, y, n = frame(unit(P[-1] - P[-2]) + r.normal(0, 0.25, 3) + [0, -0.25, 0.1])
        k = r.integers(5, 8)
        for j in range(k):
            q = j / k * 6.283 + r.normal(0, 0.08)
            o = x * math.cos(q) + y * math.sin(q)
            petal(
                b,
                P[-1] + o * 0.0012,
                o + n * 0.25,
                n,
                r.uniform(0.0090, 0.0112),
                0.0092,
                lin("#f0b400"),
                r.uniform(0.35, 0.75),
                7,
                0.64,
                PETAL,
                lin("#ffdb2e"),
            )
        b.ball(P[-1] + n * 0.0022, (0.0022, 0.0018), lin("#9fb02e"), n, LEAF, 3, 7)
        for j in range(26):
            d = unit(n * r.uniform(0.6, 1.2) + (x * r.normal() + y * r.normal()) * 0.7)
            e = P[-1] + n * 0.001 + d * 0.0042
            b.ball(e, (0.0004, 0.0008), lin("#f2c21a"), d, PETAL, 2, 4)
    return b


def monkey(seed):
    """Primrose monkeyflower: a mat of small leaves, one yellow flower on a thread."""
    r, b = np.random.default_rng(seed), B()
    for i in range(r.integers(4, 7)):
        c0 = np.append(r.normal(0, 0.022, 2), 0)
        for j in range(r.integers(6, 9)):
            a = r.uniform(0, 6.283)
            leaf(
                b,
                c0,
                a,
                r.uniform(0.010, 0.020),
                0.0062,
                r.uniform(0.8, 1.3),
                r.uniform(-0.2, 0.3),
                shade(lin("#5f8f42"), lin("#86ad5c"), 5, 0.6),
                5,
                0.2,
                LEAF,
                0.6,
            )
        if r.random() < 0.75:
            a = r.uniform(0, 6.283)
            P = arc(c0, a, r.uniform(0.035, 0.075), 0.1, r.uniform(0, 0.4), 6)
            b.stem(P, 0.00035, lin("#9a7a4e"), 4)
            x, y, n = frame(unit([math.cos(a), math.sin(a) - 0.6, 0.7]))
            b.stem(np.array([P[-1], P[-1] + n * 0.005]), [0.0008, 0.0017], lin("#d6a51a"), 6, PETAL)
            for j in range(5):
                q = j / 5 * 6.283 + 0.3
                o = x * math.cos(q) + y * math.sin(q)
                petal(
                    b,
                    P[-1] + n * 0.005 + o * 0.001,
                    o + n * 0.15,
                    n,
                    0.0068,
                    0.0062,
                    lin("#f0bb10"),
                    -0.35,
                    6,
                    0.62,
                    PETAL,
                    lin("#ffdf45"),
                )
            for j in range(3):
                b.ball(
                    P[-1] + n * 0.0058 + (x * r.normal() + y * r.normal()) * 0.0008,
                    0.00035,
                    lin("#a03a12"),
                    n,
                    PETAL,
                    2,
                    4,
                )
    return b


def shooting(seed, scapes=(1, 3)):
    """Sierra shootingstar: petals bent back, dark tip pointing down."""
    r, b = np.random.default_rng(seed), B()
    for i in range(r.integers(6, 10)):
        a = r.uniform(0, 6.283)
        k = r.uniform(0.85, 1.15)
        leaf(
            b,
            [0, 0, 0],
            a,
            r.uniform(0.09, 0.17),
            r.uniform(0.014, 0.022),
            r.uniform(0.1, 0.6),
            r.uniform(0.1, 0.7),
            shade(lin("#5f9440") * k, lin("#86ad52") * k, 8),
            8,
            0.25,
            LEAF,
            1.35,
        )
    for i in range(r.integers(*scapes)):
        a0 = r.uniform(0, 6.283)
        P = arc([0, 0, 0], a0, r.uniform(0.20, 0.34), 0.03, r.uniform(0.02, 0.2), 9)
        b.stem(P, np.linspace(0.0019, 0.0014, 9), shade(lin("#7f9a50"), lin("#8a5f55"), 9), 6)
        for j in range(r.integers(4, 9)):
            a = r.uniform(0, 6.283)
            C = arc(P[-1], a, r.uniform(0.026, 0.050), r.uniform(0.15, 0.7), r.uniform(1.4, 2.3), 8, 1.1)
            b.stem(C, 0.00055, lin("#8a5a5a"), 4)
            n = unit(C[-1] - C[-2])  # where the flower points
            x, y, n = frame(n)
            e = C[-1]
            b.stem(np.array([e - n * 0.001, e + n * 0.003]), [0.0014, 0.0026], lin("#6f8a45"), 6)
            mag = [lin("#c9429a"), lin("#d96ab4"), lin("#b8348f")][r.integers(3)]
            for m in range(5):
                q = m / 5 * 6.283
                o = x * math.cos(q) + y * math.sin(q)
                petal(
                    b,
                    e + n * 0.0032 + o * 0.0020,
                    o + n * 0.25,
                    -n,
                    r.uniform(0.015, 0.019),
                    0.0054,
                    lin("#f2e2b0"),
                    1.9,
                    8,
                    0.52,
                    PETAL,
                    mag,
                    0.30,
                )
            b.stem(
                np.array([e + n * 0.003, e + n * 0.0065, e + n * 0.0145]),
                [0.0024, 0.0021, 0.0004],
                np.array([lin("#e8c93a"), lin("#4a1430"), lin("#2a0c1e")]),
                7,
                PETAL,
            )
    return b


def kalmia(seed):
    """Bog kalmia: a low shrub with leathery leaves in pairs and pink bowls for flowers."""
    r, b = np.random.default_rng(seed), B()
    for i in range(r.integers(7, 12)):
        a = r.uniform(0, 6.283)
        at = np.array([math.cos(a), math.sin(a), 0]) * 0.045 * math.sqrt(r.random())
        P = arc(at, a + r.normal(0, 0.6), r.uniform(0.055, 0.12), r.uniform(0.2, 0.9), -r.uniform(0.1, 0.8), 8, 1.0)
        b.stem(P, np.linspace(0.0012, 0.0006, 8), shade(lin("#6b4a36"), lin("#8a5a44"), 8), 5, WOOD)
        for j in range(2, 8):
            for s in (0, math.pi):
                q = j * 1.57 + s + r.normal(0, 0.2)
                k = r.uniform(0.8, 1.2)
                leaf(
                    b,
                    P[j],
                    q,
                    r.uniform(0.012, 0.019),
                    0.0050,
                    r.uniform(0.5, 1.0),
                    r.uniform(0.0, 0.5),
                    shade(lin("#3e6a34") * k, lin("#5d8544") * k, 5, 0.8),
                    5,
                    0.35,
                    LEAF,
                    0.85,
                )
        if r.random() < 0.62:
            for j in range(r.integers(2, 6)):
                q = r.uniform(0, 6.283)
                C = arc(P[-1], q, r.uniform(0.010, 0.020), r.uniform(0.1, 0.8), 0.2, 4)
                b.stem(C, 0.0004, lin("#a5434a"), 4)
                n = unit(C[-1] - C[-2] + r.normal(0, 0.25, 3) + [0, -0.3, 0])
                x, y, n = frame(n)
                R = r.uniform(0.0055, 0.0072)
                # a shallow bowl with five corners
                m = 20
                ring = np.arange(m) / m * 6.283
                V, F, col = [C[-1]], [], [lin("#c2447a")]
                for z, rr in ((0.12, 0.38), (0.30, 0.72), (0.62, 1.0)):
                    w = 1 + 0.10 * z / 0.62 * np.cos(5 * ring)
                    V += list(
                        C[-1]
                        + n * R * z
                        + (x[None] * np.cos(ring)[:, None] + y[None] * np.sin(ring)[:, None]) * (R * rr * w)[:, None]
                    )
                    col += [lin("#e87aa8") * (0.8 + 0.4 * z) if z < 0.6 else lin("#f3a3c4")] * m
                F += [(0, 1 + g, 1 + (g + 1) % m) for g in range(m)]
                for h in range(2):
                    F += [
                        (1 + h * m + g, 1 + (h + 1) * m + g, 1 + (h + 1) * m + (g + 1) % m, 1 + h * m + (g + 1) % m)
                        for g in range(m)
                    ]
                b.add(V, F, np.array(col), PETAL)
                for g in range(10):
                    q = g / 10 * 6.283
                    o = x * math.cos(q) + y * math.sin(q)
                    e = C[-1] + n * R * 0.35 + o * R * 0.62
                    b.stem(
                        np.array([C[-1] + n * R * 0.08, C[-1] + n * R * 0.40 + o * R * 0.35, e]),
                        0.00012,
                        lin("#f2d5de"),
                        3,
                        PETAL,
                    )
                    b.ball(e, 0.00042, lin("#5a2432"), n, PETAL, 2, 4)
                b.stem(np.array([C[-1], C[-1] + n * R * 0.8]), 0.0002, lin("#e06a9a"), 3, PETAL)
    return b


def gentian(seed):
    """Newberry's gentian: white goblets close to the ground."""
    r, b = np.random.default_rng(seed), B()
    for i in range(r.integers(8, 12)):
        a = r.uniform(0, 6.283)
        leaf(
            b,
            [0, 0, 0],
            a,
            r.uniform(0.018, 0.034),
            0.0075,
            r.uniform(0.7, 1.3),
            r.uniform(-0.1, 0.3),
            shade(*GREEN["leaf"], 6, 0.7),
            6,
            0.2,
            LEAF,
            1.1,
        )
    for i in range(r.integers(1, 3)):
        a = r.uniform(0, 6.283)
        P = arc([0, 0, 0], a, r.uniform(0.025, 0.05), 0.2, 0.0, 4)
        b.stem(P, 0.0013, lin("#7d9450"), 5)
        x, y, n = frame(unit(P[-1] - P[-2]))
        m = 20
        ring = np.arange(m) / m * 6.283
        V, col = [], []
        for z, rr, c in (
            (0, 0.0024, "#8a9a5a"),
            (0.012, 0.0050, "#cfd5b8"),
            (0.024, 0.0075, "#eef0e6"),
            (0.031, 0.0105, "#ffffff"),
            (0.034, 0.0150, "#ffffff"),
        ):
            lobes = 1 + (0.30 * np.cos(5 * ring) if z > 0.03 else 0)
            V += list(
                P[-1]
                + n * z
                + (x[None] * np.cos(ring)[:, None] + y[None] * np.sin(ring)[:, None])
                * (rr * lobes * np.ones(m))[:, None]
            )
            stripe = (np.cos(5 * ring) > 0.75) & (z < 0.032)
            col += [lin("#5d6248") if s else lin(c) for s in stripe]
        F = [
            (h * m + g, h * m + (g + 1) % m, (h + 1) * m + (g + 1) % m, (h + 1) * m + g)
            for h in range(4)
            for g in range(m)
        ]
        b.add(V, F, np.array(col), PETAL)
    return b


def moss(seed, kind="sphagnum"):
    """The heads of peat moss, seen from above: stars packed side by side in a cushion."""
    r, b = np.random.default_rng(seed), B()
    n = 150
    R = 0.055
    tones = [lin("#93a13c"), lin("#b3ad4a"), lin("#7f9a3e"), lin("#a9744a")]
    for i in range(n):
        q = i * 2.39996
        rr = R * math.sqrt((i + 0.5) / n)
        z = 0.020 * (1 - (rr / R) ** 2) + r.normal(0, 0.001)
        at = np.array([rr * math.cos(q), rr * math.sin(q), z])
        c = tones[r.choice(4, p=[0.4, 0.25, 0.25, 0.10])] * r.uniform(0.85, 1.2)
        out = unit([rr * math.cos(q) * 0.6, rr * math.sin(q) * 0.6, R])
        x, y, n_ = frame(out)
        b.ball(at, (0.0022, 0.0018), c * 1.1, n_, LEAF, 2, 5)
        for j in range(9):
            a = j / 9 * 6.283 + r.normal(0, 0.1)
            o = x * math.cos(a) + y * math.sin(a)
            petal(b, at, o + n_ * 0.35, -n_, r.uniform(0.0045, 0.0062), 0.0016, c * 0.95, 0.9, 4, 0.35, LEAF, c * 1.25)
    return b


def seedling(seed):
    """A lodgepole pine in its first years."""
    r, b = np.random.default_rng(seed), B()
    L = r.uniform(0.10, 0.24)
    P = arc([0, 0, 0], r.uniform(0, 6.28), L, 0.03, 0.05, 8)
    b.stem(P, np.linspace(0.0028, 0.0012, 8), lin("#7a5a40"), 6, WOOD)
    twigs = [(P, 0.35)]
    for i in range(r.integers(4, 9)):
        t = r.uniform(0.35, 0.9)
        q = P[int(t * 7)]
        a = r.uniform(0, 6.283)
        C = arc(q, a, L * (1.1 - t) * r.uniform(0.5, 0.8), 1.0, -0.7, 6)
        b.stem(C, np.linspace(0.0013, 0.0008, 6), lin("#7a5a40"), 5, WOOD)
        twigs.append((C, 0.1))
    for C, s in twigs:
        T = unit(np.gradient(C, axis=0))
        for u in np.linspace(s, 1.0, max(6, int(L * 90))):
            i0 = min(len(C) - 2, int(u * (len(C) - 1)))
            q = C[i0] + (C[i0 + 1] - C[i0]) * (u * (len(C) - 1) - i0)
            for j in range(4):
                d = unit(T[i0] * r.uniform(0.6, 1.1) + unit(r.normal(0, 1, 3)) * 0.9)
                l_ = r.uniform(0.024, 0.040)
                k = r.uniform(0.8, 1.2)
                b.ribbon(
                    np.array([q, q + d * l_ * 0.5, q + d * l_]),
                    [0.0009, 0.0010, 0.0002],
                    r.normal(0, 1, 3),
                    np.array([lin("#4a6e33"), lin("#5f8a3e"), lin("#7f9f4a")]) * k,
                    0.3,
                )
    return b


def litter(seed):
    """Last year's leaves, lying flat."""
    r, b = np.random.default_rng(seed), B()
    for i in range(26):
        a = r.uniform(0, 6.283)
        L = r.uniform(0.05, 0.14)
        at = np.append(r.normal(0, 0.035, 2), r.uniform(0.001, 0.012))
        d = np.array([math.cos(a), math.sin(a), r.normal(0, 0.05)])
        t = np.linspace(-0.5, 0.5, 5)[:, None]
        P = at + d * L * t + across(a) * (t**2) * L * r.normal(0, 0.35)
        c = [lin("#a08a5c"), lin("#8a7148"), lin("#c2ab78"), lin("#6e5638")][r.integers(4)]
        b.ribbon(
            P,
            np.array([0.3, 1, 1, 0.9, 0.2]) * r.uniform(0.0016, 0.0032),
            across(a) + [0, 0, r.normal(0, 0.4)],
            c * r.uniform(0.8, 1.15),
            0.2,
            WOOD,
        )
    return b


KINDS = {
    "holm": holm,
    "inflated": inflated,
    "spikerush": spikerush,
    "rush": rush,
    "muhly": muhly,
    "hairgrass": hairgrass,
    "cotton": cotton,
    "aster": aster,
    "bistort": bistort,
    "buttercup": buttercup,
    "monkey": monkey,
    "shooting": shooting,
    "kalmia": kalmia,
    "gentian": gentian,
    "moss": moss,
    "seedling": seedling,
    "litter": litter,
}
