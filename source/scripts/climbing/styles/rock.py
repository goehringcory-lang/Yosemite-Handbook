"""Granite: a wall with cracks, flakes, and edges, a boulder, and what granite looks like."""

import math

import numpy as np

import kit3d as k


def granite(name='granite', bump=1.0, speck=1.0, cracks=1.0):
    """The stone itself: its tone comes from paint(), the grains and the finest cracks are added here."""
    q = k.Nodes(name)
    w = q.at('Object')
    c = q.n('Attribute', attribute_name='tone').outputs['Color']
    # hairline cracks: where a slow noise crosses its middle, mostly up and down
    l = q.noise(q.at('Object', (1, 1, 0.16), (0, 0.12, 0)), 0.75, 3, 0.50, 0.15)
    l = q.math('ABSOLUTE', q.math('SUBTRACT', l, 0.5))
    line = q.math('SUBTRACT', 1.0, q.ramp(l, 0.0007, 0.0024))
    show = q.ramp(q.noise(w, 0.6, 2), 0.52, 0.60)
    line = q.math('MULTIPLY', line, q.math('MULTIPLY', show, cracks))
    # the grains: pale feldspar, gray quartz, black biotite
    sep = q.n('SeparateColor')
    q.put(q.cells(w, 210, out='Color'), sep.inputs[0])
    c = q.mix(q.math('MULTIPLY', q.ramp(sep.outputs[0], 0.70, 0.86), 0.34 * speck), c, (0.80, 0.78, 0.73))
    c = q.mix(q.math('MULTIPLY', q.ramp(sep.outputs[1], 0.84, 0.92), 0.62 * speck), c, (0.045, 0.043, 0.042))
    c = q.mix(q.math('MULTIPLY', q.ramp(sep.outputs[2], 0.62, 0.8), 0.22 * speck), c, (0.30, 0.295, 0.285))
    n = q.noise(w, 21, 8, 0.70)
    c = q.mix(q.math('MULTIPLY', q.ramp(n, 0.44, 0.30), 0.45), c, (0.12, 0.112, 0.10))
    c = q.mix(q.math('MULTIPLY', line, 0.85), c, (0.035, 0.032, 0.03))
    h = q.math('ADD', n, q.math('MULTIPLY', sep.outputs[0], 0.035))
    h = q.math('SUBTRACT', h, q.math('MULTIPLY', line, 0.55))
    return q.done(c, 0.80, q.bump(h, 0.75 * bump, 0.035), Specular_IOR_Level=0.35)


def paint(
    P,
    N_,
    seed=1,
    light=(0.52, 0.495, 0.455),
    gray=(0.33, 0.325, 0.315),
    warm=(0.52, 0.385, 0.235),
    warmth=0.5,
    streaks=0.6,
    lichen=0.4,
    deep=None,
    chalk=(),
):
    """The tone of the rock at every point: gray and golden stone, dark lines where water runs, lichen, dirt in cracks."""
    x, y, z = P.T
    u = x + 0.6 * y
    f = lambda a, b, s, n=5, g=0.55: k.fbm(u * a + 0.3 * y, z * b + 0.2 * y, seed * 97 + s, n, g)
    mix = lambda a, b, t: a * (1 - t[:, None]) + np.asarray(b) * t[:, None]
    c = np.repeat(np.array([light]), len(P), 0)
    c = mix(c, gray, k.smooth(f(0.8, 0.6, 1, 6), -0.05, 0.45) * 0.85)
    c = mix(c, warm, k.smooth(f(0.55, 0.40, 2, 6) + 0.35 * f(3.0, 1.5, 12, 4), 0.02, 0.38) * warmth)
    c = mix(c, (0.66, 0.635, 0.59), k.smooth(f(1.1, 0.8, 3, 6), 0.20, 0.42) * 0.55)  # pale scars
    c *= 1 + 0.22 * f(3.5, 3.0, 4, 6, 0.62)[:, None]
    # water draws dark lines down the face
    s = k.smooth(f(3.4, 0.10, 5, 5, 0.62), 0.10, 0.45) * k.smooth(f(0.9, 0.16, 6, 3), -0.10, 0.35)
    c = mix(c, (0.085, 0.082, 0.080), s * streaks * k.smooth(N_[:, 2], 0.5, 0.1))
    s = k.smooth(f(9.0, 0.22, 7, 4, 0.62), 0.18, 0.5) * k.smooth(f(1.3, 0.2, 8, 3), 0.05, 0.4)
    c = mix(c, (0.60, 0.585, 0.55), s * 0.5)
    # lichen on what looks up, and in patches
    l = k.smooth(f(7.0, 6.0, 9, 7, 0.68), 0.05, 0.28) * np.maximum(
        k.smooth(f(0.8, 0.7, 10, 4), 0.12, 0.40), k.smooth(N_[:, 2], 0.25, 0.7)
    )
    c = mix(c, (0.115, 0.120, 0.095), l * lichen)
    d = k.smooth(f(1.9, 1.7, 11, 3), 0.52, 0.60)  # dark lumps of older rock
    c = mix(c, (0.15, 0.148, 0.145), d * 0.75)
    if deep is not None:
        c = mix(c, (0.055, 0.048, 0.040), deep)
    for cx, cz, r in chalk:  # where hands have been
        d = np.hypot(x - cx, (z - cz) * 1.25) / r + 0.55 * f(16, 14, 13, 4)
        c = mix(c, (0.80, 0.79, 0.77), k.smooth(d, 1.0, 0.25) * 0.62)
    return np.clip(c, 0.01, 0.9)


def tone(o, c):
    a = o.data.color_attributes.new(name='tone', type='FLOAT_COLOR', domain='POINT')
    a.data.foreach_set('color', np.column_stack([c, np.ones(len(c))]).astype('f4').ravel())


def flakes(x, z, seed, n, size, thick, box):
    """Thin sheets that still stick to the wall, each with one sharp and ragged edge."""
    r = np.random.default_rng(seed)
    out = np.zeros_like(x)
    for _ in range(n):
        cx, cz = r.uniform(box[0], box[1]), r.uniform(box[2], box[3])
        a, b = size * r.uniform(0.5, 1.4), size * r.uniform(0.8, 2.4)
        t = thick * r.uniform(0.4, 1.3)
        ang = r.uniform(-0.45, 0.45)
        dx, dz = x - cx, z - cz
        u, v = dx * math.cos(ang) + dz * math.sin(ang), -dx * math.sin(ang) + dz * math.cos(ang)
        d = np.maximum(np.abs(u) / a, np.abs(v) / b) + 0.22 * k.fbm(
            x * 2.2 / size * 0.4 + 5, z * 2.2 / size * 0.4, int(r.integers(1e6)), 4
        )
        grow = 0.35 + 0.65 * np.clip((v / b + 1) / 2, 0, 1) if r.random() < 0.6 else 1.0
        out += t * grow * k.smooth(d, 1.0, 1.0 - 0.03 / size)
    return out


class Wall:
    """A face of granite near the plane y = 0; the air is at y < 0. out(x, z) says how far the rock stands out."""

    def __init__(
        self,
        x=(-4, 4),
        z=(-3.5, 3.5),
        step=0.02,
        relief=0.10,
        seed=3,
        cracks=(),
        edge=None,
        back=4.0,
        sheets=(9, 0.5, 0.05),
        tilt=0.0,
        more=None,
        **look,
    ):
        self.look = look
        self.x, self.z, self.step, self.relief, self.seed = x, z, step, relief, seed
        self.cracks, self.edge, self.back, self.sheets, self.tilt, self.more = cracks, edge, back, sheets, tilt, more

    def out(self, x, z):
        x, z = np.asarray(x, float), np.asarray(z, float)
        s = self.seed
        h = self.relief * k.fbm(x * 0.35 + 2, z * 0.22, s, 3)
        h = h + self.relief * 0.30 * k.fbm(x * 1.6, z * 0.9, s + 5, 4)
        h = h + self.relief * 0.05 * k.fbm(x * 9, z * 7, s + 9, 4)
        if self.sheets:
            n, size, t = self.sheets
            h = h + flakes(x, z, s + 2, n, size, t, (*self.x, *self.z))
        if self.more:
            h = h + self.more(x, z)
        return h - z * math.tan(math.radians(self.tilt))

    def y(self, x, z):
        return -self.out(x, z)

    def normal(self, x, z, e=0.03):
        gx = (self.out(x + e, z) - self.out(x - e, z)) / 2 / e
        gz = (self.out(x, z + e) - self.out(x, z - e)) / 2 / e
        n = np.array([-float(gx), -1.0, -float(gz)])
        return n / np.linalg.norm(n)

    def build(self, mat, name='wall'):
        z = np.arange(self.z[0], self.z[1] + self.step, self.step)
        cols = []  # each column: x at every height, and how deep behind the face
        if not self.cracks:
            for x in np.arange(self.x[0], self.x[1] + self.step, self.step):
                cols.append((np.full(len(z), x), np.zeros(len(z)), np.zeros(len(z))))
        else:
            C = sorted(self.cracks, key=lambda c: float(c['x'](0.0)))
            left = None
            for i, c in enumerate(C):
                xc, hw = c['x'](z), np.maximum(c['half'](z), 0.0004)
                dep = c['depth'](z)
                r = c.get('round', 0.010)
                a = self.x[0] if i == 0 else None
                prev = np.full(len(z), self.x[0]) if left is None else left
                n = max(3, int((float(c['x'](0.0)) - r - float(prev[len(z) // 2])) / self.step))
                for t in np.linspace(0, 1, n, endpoint=False):
                    cols.append((prev + (xc - hw - r - prev) * t, np.zeros(len(z)), np.zeros(len(z))))
                for t in np.linspace(0, 1, 6, endpoint=False):  # the rounded lip
                    cols.append(
                        (
                            xc - hw - r + r * math.sin(t * math.pi / 2),
                            r * (1 - math.cos(t * math.pi / 2)) * np.minimum(1, dep / r / 2),
                            np.zeros(len(z)),
                        )
                    )
                m = 14
                for t in np.linspace(0, 1, m):  # the side, going in
                    cols.append(
                        (
                            xc - hw * (1 - 0.25 * t),
                            r * np.minimum(1, dep / r / 2) + (dep - r).clip(0) * t,
                            np.full(len(z), 1.0),
                        )
                    )
                for t in np.linspace(1, 0, m):
                    cols.append(
                        (
                            xc + hw * (1 - 0.25 * t),
                            r * np.minimum(1, dep / r / 2) + (dep - r).clip(0) * t,
                            np.full(len(z), 1.0),
                        )
                    )
                for t in np.linspace(1, 0, 6, endpoint=False)[::1]:
                    cols.append(
                        (
                            xc + hw + r - r * math.sin(t * math.pi / 2),
                            r * (1 - math.cos(t * math.pi / 2)) * np.minimum(1, dep / r / 2),
                            np.zeros(len(z)),
                        )
                    )
                left = xc + hw + r
            n = max(3, int((self.x[1] - float(left[len(z) // 2])) / self.step))
            for t in np.linspace(0, 1, n + 1):
                cols.append((left + (self.x[1] - left) * t, np.zeros(len(z)), np.zeros(len(z))))
        X = np.stack([c[0] for c in cols], 1)
        D = np.stack([c[1] for c in cols], 1)
        I = np.stack([c[2] for c in cols], 1)
        Z = np.repeat(z[:, None], X.shape[1], 1)
        Y = -self.out(X, Z) + D
        X = X + I * 0.006 * k.fbm(D * 22 + 3, Z * 9, self.seed + 31, 4)
        Y = Y + (1 - np.minimum(1, D / 0.02)) * 0
        # the wall turns away at its edges
        for side, xe in (self.edge or {}).items():
            sg = -1 if side == 'l' else 1
            base = X[:, 0] if sg < 0 else X[:, -1]
            by = Y[:, 0] if sg < 0 else Y[:, -1]
            r = xe
            ex, ey = [], []
            wob = (
                0.26 * k.fbm(z * 0.55, 3 + sg, self.seed + 40, 3)
                + 0.10 * k.fbm(z * 1.7, 5 + sg, self.seed + 42, 3)
                + 0.035 * k.fbm(z * 6, 9 + sg, self.seed + 44, 4)
            )
            for a in np.linspace(0, math.pi / 2, 12)[1:]:
                ex.append(base + sg * ((r + 0.02) * math.sin(a) + wob * math.sin(a) ** 2))
                ey.append(by + r * (1 - math.cos(a)))
            for t in np.linspace(0, 1, 40)[1:]:
                y1 = ey[10] + self.back * t
                ex.append(ex[10] + sg * (0.10 * k.fbm(y1 * 1.3, z * 0.8, self.seed + 50, 4) + 0.25 * t) * min(1, t * 6))
                ey.append(y1)
            ex, ey = np.stack(ex, 1), np.stack(ey, 1)
            zz = np.repeat(z[:, None], ex.shape[1], 1)
            if sg < 0:
                X, Y, Z = (
                    np.concatenate([ex[:, ::-1], X], 1),
                    np.concatenate([ey[:, ::-1], Y], 1),
                    np.concatenate([zz, Z], 1),
                )
            else:
                X, Y, Z = np.concatenate([X, ex], 1), np.concatenate([Y, ey], 1), np.concatenate([Z, zz], 1)
        m, n = X.shape
        i = np.arange(m * n).reshape(m, n)
        f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        P = np.stack([X, Y, Z], -1)
        self.o = k.mesh(name, P.reshape(-1, 3), f, mat)
        nn = np.cross(np.gradient(P, axis=1), np.gradient(P, axis=0))
        nn /= np.linalg.norm(nn, axis=-1, keepdims=True) + 1e-12
        # hollows are darker: how far the rock lies behind its surroundings
        from scipy import ndimage as nd

        low = Y - nd.gaussian_filter(Y, 6)
        deep = np.clip(k.smooth(low, 0.012, 0.09) * 0.8 + k.smooth(self._deep(D, X.shape), 0.01, 0.10), 0, 1)
        tone(self.o, paint(P.reshape(-1, 3), nn.reshape(-1, 3), self.seed, deep=deep.ravel(), **self.look))
        return self.o

    @staticmethod
    def _deep(D, shape):
        out = np.zeros(shape)
        out[:, : D.shape[1]] = D
        return out


def boulder(size=(3.2, 2.6, 4.2), seed=5, n=260, cuts=9, sharp=0.10):
    """A block with rounded corners and flat faces: points, faces, and a function that finds the surface along a ray."""
    # directions on a cube, blown up to a sphere, so that the points lie evenly
    r = np.random.default_rng(seed)
    P, F, c = [], [], 0
    t = np.linspace(-1, 1, n)
    A, B = np.meshgrid(np.tan(t * math.pi / 4), np.tan(t * math.pi / 4))
    for ax in range(3):
        for sg in (1, -1):
            q = np.zeros((n, n, 3))
            q[..., ax] = sg
            q[..., (ax + 1) % 3] = A
            q[..., (ax + 2) % 3] = B * sg
            P.append(q.reshape(-1, 3))
            i = np.arange(n * n).reshape(n, n) + c
            F.append(np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4))
            c += n * n
    d = np.concatenate(P)
    d /= np.linalg.norm(d, axis=1, keepdims=True)
    planes = [
        ((1, 0, 0.0), 1.0),
        ((-1, 0, 0.0), 1.0),
        ((0, 1, 0), 1.0),
        ((0, -1, 0), 1.0),
        ((0, 0, 1), 1.0),
        ((0, 0, -1), 1.0),
    ]
    for _ in range(cuts):
        v = r.normal(size=3)
        planes.append((v / np.linalg.norm(v), r.uniform(1.02, 1.32)))
    size = np.asarray(size, float) / 2

    def radius(d):
        s = 0
        p = 1 / sharp
        for v, off in planes:
            s = s + np.maximum(0, (d / 1.0) @ np.asarray(v, float) / off) ** p
        return s ** (-1 / p)

    v = d * radius(d)[:, None] * size
    return v, np.concatenate(F), d
