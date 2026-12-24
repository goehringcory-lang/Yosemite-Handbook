"""A climber: body, clothes, shoes, helmet, harness, chalk bag. Built once at rest, then posed for every picture.

Rest pose: x to the climber's left, -y to the front, z up. All in meters."""

import math

import numpy as np

import human as h
import kit3d as k

EYES = (14598, 14742)


def quads(faces):
    return np.array([list(f) if len(f) == 4 else [f[0], f[1], f[2], f[2]] for f in faces])


def refine(v, f, w, times=1, relax=2):
    """Every quad becomes four; then the points move a little toward their neighbors, so that no facets stay."""
    f = quads(f)
    for _ in range(times):
        e = np.sort(np.stack([f, np.roll(f, -1, 1)], 2).reshape(-1, 2), 1)
        u, back = np.unique(e, axis=0, return_inverse=True)
        back = back.reshape(-1, 4) + len(v)
        mid = len(v) + len(u) + np.arange(len(f))
        v = np.concatenate([v, v[u].mean(1), v[f].mean(1)])
        w = np.concatenate([w, w[u].mean(1), w[f].mean(1)])
        f = np.concatenate([np.stack([f[:, i], back[:, i], mid, back[:, (i + 3) % 4]], 1) for i in range(4)])
    for _ in range(relax):
        s, c = np.zeros_like(v), np.zeros(len(v))
        for i in range(4):
            a, b = f[:, i], f[:, (i + 1) % 4]
            np.add.at(s, a, v[b])
            np.add.at(s, b, v[a])
            np.add.at(c, a, 1)
            np.add.at(c, b, 1)
        edge = np.zeros(len(v), bool)
        e = np.sort(np.stack([f, np.roll(f, -1, 1)], 2).reshape(-1, 2), 1)
        u, n = np.unique(e, axis=0, return_counts=True)
        edge[u[(n == 1) & (u[:, 0] != u[:, 1])].ravel()] = True
        q = ~edge & (c > 0)
        v = v.copy()
        v[q] = v[q] * 0.5 + 0.5 * s[q] / c[q, None]
    return v, f, w


def pick(v, faces, keep, some=False):
    """The faces whose points all pass (some: at least one of them), with their own short list of points."""
    f = quads(faces)
    f = f[keep[f].any(1) if some else keep[f].all(1)]
    used = np.unique(f)
    new = np.full(len(v), -1)
    new[used] = np.arange(len(used))
    return used, new[f]


def normals(v, f):
    n = np.cross(v[f[:, 2]] - v[f[:, 0]], v[f[:, 3]] - v[f[:, 1]])
    o = np.zeros_like(v)
    for i in range(4):
        np.add.at(o, f[:, i], n)
    return o / (np.linalg.norm(o, axis=1, keepdims=True) + 1e-12)


def noise3(p, scale, seed=0, n=3):
    x, y, z = (p * scale).T
    return (
        k.fbm(x + 0.37 * z, y + 5.2, seed, n)
        + k.fbm(y - 0.41 * x + 3.1, z, seed + 9, n)
        + k.fbm(z + 0.23 * y, x - 7.7, seed + 21, n)
    ) / 1.8


def nearest(v, base, w):
    """Weights of the closest point of the body."""
    from scipy.spatial import cKDTree

    d, i = cKDTree(base).query(v, k=6)
    a = 1 / (d + 1e-4) ** 2
    a /= a.sum(1, keepdims=True)
    return (w[i] * a[..., None]).sum(1)


def outline(P, c, n=48, grow=0.012):
    """The hull of flat points around c, as distance by angle."""
    from scipy.spatial import ConvexHull

    q = P[ConvexHull(P).vertices]
    a = np.arange(n) / n * 2 * math.pi
    d = np.stack([np.cos(a), np.sin(a)], 1)
    r = np.zeros(n)
    m = len(q)
    for i in range(m):
        p0, p1 = q[i] - c, q[(i + 1) % m] - c
        e = p1 - p0
        nn = np.array([e[1], -e[0]])
        off = nn @ p0
        den = d @ nn
        t = np.where(np.abs(den) > 1e-9, off / np.where(np.abs(den) > 1e-9, den, 1), np.inf)
        if off < 0:
            t = np.where(den < 0, t, np.inf)
        else:
            t = np.where(den > 0, t, np.inf)
        r = t if i == 0 else np.minimum(r, t)
    return c + d * (r + grow)[:, None]


class Climber:
    def __init__(
        self,
        name,
        gender=1.0,
        muscle=0.75,
        weight=0.4,
        race=(('caucasian', 1.0),),
        height=0.5,
        skin='#c98f6b',
        shirt='#2f6d8c',
        pants='#4a4d52',
        shoes='#d8a021',
        sole='#1d1d1f',
        hair='#3a281c',
        helmet=None,
        hat=None,
        harness='#23272b',
        trim='#e0632f',
        sleeve=0.62,
        leg=-0.70,
        tail=False,
        chalk=True,
        chalkbag=None,
        extra=(),
    ):
        self.name = name
        self.v = v = h.shape(gender, muscle, weight, race, height, extra)
        _, self.g = h.base()
        self.bones, _, self.names, self.w = h.rig()
        self.J = h.joints(v)
        self.items = []
        g = self.g
        ax = np.abs(v[:, 0])
        z = v[:, 2]
        body = np.zeros(len(v), bool)
        body[:13380] = True
        waist, neck = self.J['pelvis'][0][2] + 0.075, self.J['neck_01'][0][2]
        self.waist = waist
        # ---- skin: head, neck, arms from the sleeve on
        a, b, c = (self.J[n + '_l'][0] for n in ('upperarm', 'lowerarm', 'hand'))
        cut = a + (b - a) * min(1, sleeve) + (c - b) * max(0, sleeve - 1)
        arm = (np.column_stack([ax, v[:, 1], v[:, 2]]) - cut) @ h.unit(b - a if sleeve <= 1 else c - b) > -0.05
        arm &= ax > 0.19
        head = (z > neck - 0.075) & (ax < 0.13)
        front = v[:, 1] < -0.02
        head |= (z > neck - 0.12) & (ax < 0.10) & front
        hands = self.w[
            :, [self.names.index(n) for n in self.names if n[:4] in ('hand', 'inde', 'midd', 'ring', 'pink', 'thum')]
        ].sum(1)
        used, f = pick(v, g['body'], body & (arm & (z > 0.0) | head | (hands > 0.5)))
        self.skin_ids = used
        q = k.Nodes(name + ' skin')
        at = q.at('Object')
        c = k.hexcol(skin)
        tone = q.mix(q.ramp(q.noise(at, 28, 4), 0.35, 0.7), tuple(a * 0.9 for a in c), c)
        ch = q.n('Attribute', attribute_name='chalk').outputs['Fac']
        ch = q.math('MULTIPLY', ch, q.ramp(q.noise(at, 90, 4, 0.7), 0.30, 0.62, 0.35, 1.0))
        tone = q.mix(ch, tone, (0.82, 0.81, 0.79))
        self.skin = q.done(
            tone, 0.62, q.bump(q.noise(at, 420, 2), 0.12, 0.002), Subsurface_Weight=0.12, Subsurface_Scale=0.01
        )
        o = self._add('skin', used, v[used], f, self.skin, sub=1)
        chalky = np.zeros(len(used), 'f4')
        if chalk:
            chalky = k.smooth(hands[used], 0.55, 1.0).astype('f4') * 0.22
            fing = self.w[used][
                :, [i for i, n in enumerate(self.names) if n[:4] in ('inde', 'midd', 'ring', 'pink', 'thum')]
            ].sum(1)
            chalky = np.maximum(chalky, k.smooth(fing, 0.3, 1.0) * 0.6).astype('f4')
        o.data.attributes.new('chalk', 'FLOAT', 'POINT').data.foreach_set('value', chalky)
        # eyes
        for side in 'lr':
            ids = sorted({i for q_ in g[f'helper-{side}-eye'] for i in q_})
            keep = np.zeros(len(v), bool)
            keep[ids] = True
            used, f = pick(v, g[f'helper-{side}-eye'], keep)
            c0 = v[used].mean(0)
            q = k.Nodes('eye')
            d = q.n('Attribute', attribute_name='iris').outputs['Fac']
            col = q.mix(q.ramp(d, 0.80, 0.84), (0.72, 0.68, 0.64), (0.06, 0.035, 0.02))
            m = q.done(col, 0.12)
            e = self._add('eye', used, v[used], f, m)
            dirs = v[used] - c0
            dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
            e.data.attributes.new('iris', 'FLOAT', 'POINT').data.foreach_set('value', (-dirs[:, 1]).astype('f4'))
        # ---- clothes, cut from the smooth suit
        suit = np.zeros(len(v), bool)
        suit[15328:18002] = True
        self.clothes = []
        self.tucked = bool(harness)
        cuts = {
            'shirt': [(None, [0, 0, waist - (0.030 if harness else 0.085)], [0, 0, -1])],
            'pants': [(None, [0, 0, waist + 0.012], [0, 0, 1])],
            'shoes': [(None, [0, 0, leg + 0.012], [0, 0.25, 1])],
        }
        for s, sg in (('l', 1), ('r', -1)):
            a, b, c = (self.J[n + s][0] for n in ('upperarm_', 'lowerarm_', 'hand_'))
            q = a + (b - a) * min(1, sleeve) + (c - b) * max(0, sleeve - 1)
            cuts['shirt'].append((sg, q, h.unit(b - a if sleeve <= 1 else c - b)))
            a, b = self.J['calf_' + s][0], self.J['foot_' + s][0]
            cuts['pants'].append((sg, [0, 0, leg], [0, 0, -1]))
        neck_at = self.J['neck_01'][0]
        cuts['shirt'].append(('neck', neck_at + [0, 0, -0.050], [0, -0.55, 1]))
        self._garment(
            'shirt',
            suit & self._inside(v, cuts['shirt'], 0.0),
            k.cloth(name + ' shirt', k.hexcol(shirt)),
            self._fit_shirt,
            cuts['shirt'],
        )
        self._garment(
            'pants',
            suit & (ax < 0.34) & self._inside(v, cuts['pants'], 0.0),
            k.cloth(name + ' pants', k.hexcol(pants), weave=700),
            self._fit_pants,
            cuts['pants'],
        )
        self._garment(
            'shoes',
            suit & self._inside(v, cuts['shoes'], 0.0, True),
            self._shoe(k.hexcol(shoes), k.hexcol(sole)),
            self._fit_shoe,
            cuts['shoes'],
            True,
        )
        # ---- head
        self._head(k.hexcol(hair), helmet and k.hexcol(helmet), hat and k.hexcol(hat), tail)
        if harness:
            self._harness(k.hexcol(harness), k.hexcol(trim))
        self.bag = chalkbag and k.hexcol(chalkbag)

    # ---------- pieces
    def _add(self, name, ids, v, f, mat, sub=0, w=None, smooth=True, solid=0):
        o = k.mesh(f'{self.name} {name}', v, f, mat, smooth)
        if solid:
            k.thick(o, solid, 0)
        if sub:
            k.subdivide(o, sub)
        self.items.append((o, v, self.w[ids] if w is None else w, None))
        return o

    @staticmethod
    def _inside(v, cuts, more, below=False):
        ok = np.ones(len(v), bool)
        for side, p, n in cuts:
            d = (v - p) @ h.unit(n)
            q = d < more
            if side == 'neck':
                q |= np.abs(v[:, 0]) > 0.115
            elif side is not None and abs(np.asarray(n, float)[2]) < 0.99:  # a sleeve: only the arm of this side
                q |= v[:, 0] * side < 0.19
            ok &= q
        return ok

    def _garment(self, name, keep, mat, fit, cuts, low=False):
        used, f = pick(self.v, self.g['helper-tights'], keep, True)
        v, f, w = refine(self.v[used], f, self.w[used], 2, 3)
        n = normals(v, f)
        v = fit(v, n)
        for side, p, m in cuts:  # a straight hem: what is beyond the cut goes back to it
            m = h.unit(m)
            d = np.maximum(0, (v - p) @ m)
            if side == 'neck':
                d = np.where(np.abs(v[:, 0]) < 0.115, d, 0)
            elif side is not None and abs(m[2]) < 0.99:
                d = np.where(v[:, 0] * side > 0.19, d, 0)
            v = v - m * d[:, None]
        if name == 'shirt':  # a shirt hangs from the trunk and does not follow the legs
            w = w.copy()
            for s in 'lr':
                w[:, self.names.index('pelvis')] += w[:, self.names.index('thigh_' + s)]
                w[:, self.names.index('thigh_' + s)] = 0
        o = k.mesh(f'{self.name} {name}', v, f, mat)
        if name != 'shoes':
            k.thick(o, 0.0035, -1)
        L = np.linalg.norm(v[f] - v[np.roll(f, -1, 1)], axis=2)
        self.items.append((o, v, w, (name, f, L)))

    def _fit_shirt(self, v, n):
        ax, z = np.abs(v[:, 0]), v[:, 2]
        belly = k.smooth(z, self.waist + 0.25, self.waist - 0.02)
        loose = 0.009 + (0.004 if self.tucked else 0.020) * belly + 0.009 * k.smooth(ax, 0.20, 0.30)
        return v + n * (loose + 0.004 * noise3(v, 9, 3))[:, None]

    def _fit_pants(self, v, n):
        z = v[:, 2]
        loose = (
            0.006
            + 0.012 * k.smooth(z, 0.05, -0.25)
            + 0.010 * k.smooth(z, -0.30, -0.55)
            - 0.013 * k.smooth(z, -0.60, -0.70)
        )
        return v + n * (loose + 0.003 * noise3(v, 9, 5))[:, None]

    def _fit_shoe(self, v, n):
        z = v[:, 2]
        low = v[:, 2].min()
        out = v + n * (0.0045 + 0.002 * k.smooth(z, low + 0.03, low))[:, None]
        # a flat sole, and a toe that comes to a point
        for s, sg in (('l', 1), ('r', -1)):
            q = v[:, 0] * sg > 0
            tip_ = self.J['ball_' + s][1]
            t = k.smooth(v[:, 1], tip_[1] + 0.075, tip_[1] - 0.02)
            out[:, 0] = np.where(q, out[:, 0] + (tip_[0] - sg * 0.012 - out[:, 0]) * t * 0.42, out[:, 0])
        out[:, 2] = np.where(z < low + 0.012, low - 0.003, out[:, 2])
        return out

    def _shoe(self, color, sole):
        q = k.Nodes(self.name + ' shoe')
        h_ = q.n('Attribute', attribute_name='sole').outputs['Fac']
        return q.done(q.mix(q.ramp(h_, 0.45, 0.5), color, sole), 0.55)

    def _head(self, hair, helmet, hat, tail):
        v = self.v
        top = v[:13380, 2].max()
        c = np.array([0, 0, 0.0])
        skull = v[:13380][v[:13380, 2] > top - 0.10]
        c = np.array([0, (skull[:, 1].min() + skull[:, 1].max()) / 2, top - 0.105])
        rx = (skull[:, 0].max() - skull[:, 0].min()) / 2
        ry = (skull[:, 1].max() - skull[:, 1].min()) / 2
        self.skull = c, rx, ry, top
        head = np.zeros((1, len(self.names)))
        head[0, self.names.index('head')] = 1

        def dome(grow, low_front, low_back, n=48, m=14, up=0.0):
            """A cap over the skull; its rim runs from low_front to low_back below the middle of the skull."""
            P, F = [], []
            for j in range(m + 1):
                for i in range(n):
                    a = i / n * 2 * math.pi
                    back = (1 + math.sin(a)) / 2  # +y is the back of the head
                    low = low_front + (low_back - low_front) * back
                    zz = low + (0.105 + grow + up - low) * math.sin(j / m * math.pi / 2)
                    s = math.sqrt(max(0, 1 - (max(0, zz) / (0.105 + grow + up)) ** 2))
                    if zz < 0:
                        s = 1 - 0.8 * (zz / 0.105) ** 2
                    P.append((math.cos(a) * (rx + grow) * s, math.sin(a) * (ry + grow) * s, zz))
            for j in range(m):
                for i in range(n):
                    F.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
            return np.array(P) + c, F

        q = k.Nodes(self.name + ' hair')
        at = q.at('Object', (1, 1, 0.12))
        s = q.noise(at, 260, 3, 0.7)
        strand = q.done(
            q.mix(q.ramp(s, 0.35, 0.65), tuple(a * 0.55 for a in hair), tuple(min(1, a * 1.5) for a in hair)),
            0.5,
            q.bump(s, 0.8, 0.004),
        )
        P, F = dome(0.013, 0.052, -0.085, 48, 14, 0.004)
        P = P + (noise3(P, 24, 4) * 0.007)[:, None] * (P - c) / np.linalg.norm(P - c, axis=1, keepdims=True)
        self._add('hair', None, P, F, strand, 1, np.repeat(head, len(P), 0))
        if tail:
            back = c + [0, ry * 0.93, -0.075]
            L = [
                back,
                back + [0, 0.035, 0.0],
                back + [0.004, 0.055, -0.045],
                back + [0.006, 0.05, -0.12],
                back + [0.0, 0.038, -0.20],
            ]
            P, F = k.tube(
                k.spline(L, 7),
                np.interp(np.linspace(0, 1, 29), [0, 0.12, 0.4, 0.85, 1], [0.011, 0.02, 0.026, 0.017, 0.003]),
                16,
            )
            P = P + noise3(P, 40, 6)[:, None] * 0.004
            self._add('tail', None, P, F, strand, 1, np.repeat(head, len(P), 0))
        if hat:
            P, F = dome(0.012, 0.012, -0.045, 56, 14, 0.012)
            q = k.Nodes(self.name + ' hat')
            w_ = q.n('Attribute', attribute_name='rib').outputs['Fac']
            m = q.done(
                q.mix(q.ramp(q.noise(q.at('Object'), 200, 2), 0.4, 0.6), tuple(a * 0.8 for a in hat), hat),
                0.95,
                q.bump(w_, 0.7, 0.004),
                Sheen_Weight=0.5,
            )
            o = self._add('hat', None, P, F, m, 1, np.repeat(head, len(P), 0))
            rib = np.array([0.5 + 0.5 * math.sin(math.atan2(p[1] - c[1], p[0]) * 44) for p in P], 'f4')
            o.data.attributes.new('rib', 'FLOAT', 'POINT').data.foreach_set('value', rib)
            # the turned-up rim
            a = np.arange(56) / 56 * 2 * math.pi
            low = 0.012 + (-0.045 - 0.012) * (1 + np.sin(a)) / 2
            R = np.stack([np.cos(a) * (rx + 0.0155), np.sin(a) * (ry + 0.0155), low + 0.016], 1) + c
            P, F = k.band(R, (0, 0, 1), 0.042, 0.008, True)
            self._add('rim', None, P, F, m, 1, np.repeat(head, len(P), 0))
        if helmet:
            P, F = dome(0.026, 0.004, -0.075, 60, 16, 0.006)
            m = k.Nodes(self.name + ' helmet').done(helmet, 0.32, Coat_Weight=0.5)
            n = 60
            holes = set()
            for i in range(n):  # vents
                a = (i / n * 360) % 360
                for j in range(16):
                    t = j / 16
                    if 0.30 < t < 0.62 and (a % 36) < 13 and not 250 < a < 290:
                        holes.add(j * n + i)
            F2 = [f for i, f in enumerate(F) if i not in holes]
            self._add('helmet', None, P, F2, m, 1, np.repeat(head, len(P), 0), solid=0.012)
            dark = k.plain(self.name + ' foam', (0.02, 0.02, 0.022), 0.9)
            P, F = dome(0.013, 0.01, -0.07, 40, 10, 0.004)
            self._add('foam', None, P, F, dark, 1, np.repeat(head, len(P), 0))
            for sg in (1, -1):  # chin strap
                chin = c + [0, -ry * 0.62, -0.150]
                L = [
                    c + [sg * (rx + 0.017), 0.0, -0.02],
                    c + [sg * (rx + 0.004), -0.02, -0.09],
                    chin + [sg * 0.025, 0.0, 0.004],
                    chin,
                ]
                P, F = k.band(k.spline(L, 6), (0, -0.4, 0.9), 0.014, 0.003)
                self._add('strap', None, P, F, dark, 0, np.repeat(head, len(P), 0))

    def _harness(self, color, trim):

        suit = np.arange(15328, 18002)
        P = np.concatenate([o_v for (o, o_v, w, more) in self.items if more and more[0] in ('pants', 'shirt')])
        web = k.cloth(self.name + ' harness', color, 1200)
        edge = k.cloth(self.name + ' trim', trim, 1200)
        zz = self.waist - 0.012
        q = P[(np.abs(P[:, 2] - zz) < 0.022) & (np.abs(P[:, 0]) < 0.26)][:, :2]
        ring = outline(q, q.mean(0), 64, 0.007)
        a = np.arange(64) / 64 * 2 * math.pi
        up = zz + 0.012 * np.sin(a)  # higher at the back
        L = np.column_stack([ring, up])
        body = self.v[suit]
        for wide, t, m, dz in ((0.085 - 0.02 * (np.sin(a) < -0.5), 0.011, web, 0), (0.018, 0.016, edge, 0)):
            V, F = k.band(L + [0, 0, dz], (0, 0, 1), wide, t, True)
            self._add('belt', None, V, F, m, 1, nearest(V, body, self.w[suit]))
        self.belt = L
        # leg loops
        for s, sg in (('l', 1), ('r', -1)):
            a0, b0 = self.J['thigh_' + s][0], self.J['calf_' + s][0]
            d = h.unit(b0 - a0)
            at = a0 + d * 0.115 + np.array([0, 0.0, 0])
            nrm = h.unit(d + np.array([sg * -0.25, 0.10, 0]))
            e1 = h.unit(np.cross(nrm, [0, 1, 0]))
            e2 = np.cross(nrm, e1)
            near = P[(np.abs((P - at) @ nrm) < 0.02) & (P[:, 0] * sg > -0.004) & (np.linalg.norm(P - at, axis=1) < 0.2)]
            flat = np.stack([(near - at) @ e1, (near - at) @ e2], 1)
            ring = outline(flat, flat.mean(0), 48, 0.006)
            L = at + ring[:, :1] * e1 + ring[:, 1:] * e2
            for wide, t, m in ((0.052, 0.009, web), (0.012, 0.013, edge)):
                V, F = k.band(L, nrm, wide, t, True)
                self._add('leg loop', None, V, F, m, 1, nearest(V, body, self.w[suit]))
        # the belay loop, in front
        y = self.belt[:, 1].min() - 0.008
        w = np.zeros((1, len(self.names)))
        w[0, self.names.index('pelvis')] = 1
        P0 = [
            (0, y, zz - 0.005),
            (0, y - 0.022, zz - 0.045),
            (0, y - 0.012, zz - 0.10),
            (0, y + 0.012, zz - 0.09),
            (0, y + 0.012, zz - 0.03),
        ]
        V, F = k.band(k.spline(P0, 6, True), (1, 0, 0), 0.016, 0.005, True)
        self._add('belay loop', None, V, F, edge, 0, np.repeat(w, len(V), 0))
        self.tie = np.array([0, y - 0.02, zz - 0.05])
        # gear loops
        tube = k.plain(self.name + ' gear loop', (0.03, 0.03, 0.033), 0.5)
        self.racks = {}
        for s, sg in (('l', 1), ('r', -1)):
            for name, a1, a2 in (('front', -28, 18), ('back', 26, 66)):
                m = []
                for t in np.linspace(0, 1, 9):
                    ang = math.radians(a1 + (a2 - a1) * t)
                    x, yy = np.cos(ang) * sg, np.sin(ang)
                    j = int(round((math.atan2(yy, x) % (2 * math.pi)) / (2 * math.pi) * 64)) % 64
                    p = self.belt[j].copy()
                    out = h.unit(np.array([p[0], p[1] - self.belt[:, 1].mean(), 0]))
                    sag = math.sin(t * math.pi)
                    m.append(p + out * (0.009 + 0.012 * sag) + [0, 0, -0.018 - 0.052 * sag])
                m = np.array(m)
                V, F = k.tube(m, 0.0042, 8)
                self._add('gear loop', None, V, F, tube, 0, np.repeat(w, len(V), 0))
                self.racks[name + '_' + s] = m
        self.chalk_at = self.belt[np.argmax(self.belt[:, 1])] + [0, 0.012, -0.02]

    # ---------- the pose
    def pose(self, spec):
        """Move every piece. Gives back the places of the joints, and point(p): where a point at rest went with a bone."""
        p, out = h.pose(self.v, spec)
        M = [out['M'][n] for n in self.names]
        self.M = out['M']
        for o, v, w, more in self.items:
            q = h.skin(v, w, M)
            if more:
                name, f, L = more
                if name == 'shoes':
                    pass
                else:
                    q = self._folds(name, v, f, L, q)
            k.move(o, q)
            if more and more[0] == 'shoes' and 'sole' not in o.data.attributes:
                low = v[:, 2].min()
                o.data.attributes.new('sole', 'FLOAT', 'POINT').data.foreach_set(
                    'value', (1 - k.smooth(v[:, 2], low + 0.012, low + 0.022)).astype('f4')
                )
        self.at = out
        return out

    def _folds(self, name, v, f, L, q):
        """Cloth that is pushed together makes folds; cloth that is pulled lies flat."""
        l = np.linalg.norm(q[f] - q[np.roll(f, -1, 1)], axis=2)
        r = (l / np.maximum(L, 1e-5)).min(1)
        tight, c = np.zeros(len(v)), np.zeros(len(v))
        for i in range(4):
            np.add.at(tight, f[:, i], np.clip(1 - r, 0, 0.7))
            np.add.at(c, f[:, i], 1)
        tight /= np.maximum(c, 1)
        for _ in range(8):
            m = tight[f].mean(1)
            s = np.zeros(len(v))
            for i in range(4):
                np.add.at(s, f[:, i], m)
            tight = s / np.maximum(c, 1)
        ax, z = np.abs(v[:, 0]), v[:, 2]
        if name == 'shirt':
            along = z * 15 + ax * 9 + k.fbm(v[:, 0] * 6, v[:, 1] * 6 + z * 5, 5, 3) * 3.2
        else:
            along = z * 19 + k.fbm(v[:, 0] * 8, v[:, 1] * 8 + z * 6, 8, 3) * 2.6
        ang = np.arctan2(v[:, 1] + 0.01, ax - 0.12 if name == 'pants' else ax)
        wave = 1 - np.abs(np.mod(along + 0.35 * np.sin(ang * 2 + z * 9), 1) * 2 - 1)
        wave = wave**1.5
        patch = k.smooth(k.fbm(z * 7 + 3 * v[:, 0], ang * 1.1, 77, 2), -0.35, 0.45)
        soft = k.fbm(z * 11 + v[:, 0] * 3, ang * 1.2 + v[:, 1] * 4, 31, 3)
        n = normals(q, f)
        amp = 0.0008 + 0.0035 * patch + 0.030 * tight**1.25 * (0.4 + 0.6 * patch)
        return q + n * (wave * amp + soft * 0.005)[:, None]

    def point(self, p, bone='pelvis'):
        R, t = self.M[bone]
        return R @ np.asarray(p, float) + t

    def vector(self, p, bone='pelvis'):
        return self.M[bone][0] @ np.asarray(p, float)


def edge_hold(at, out=(0, -1, 0), up=(0, 0, 1), lean=0.0, reach=0.145):
    """A hand on an edge: fingers over it, the wrist below and a little away from the rock."""
    out, up = h.unit(out), h.unit(up)
    f = h.unit(up * math.cos(math.radians(18)) - out * math.sin(math.radians(18)) + np.cross(up, out) * lean)
    return dict(hand=np.asarray(at, float) - f * reach + out * 0.012, fingers=f, palm=-out)


def foot_hold(at, out=(0, -1, 0), toes=None, heel=8, up=(0, 0, 1), reach=0.185):
    """A foot with the toes on a hold at `at`; heel: degrees that the heel is below (-) or above (+) the toes."""
    out, up = h.unit(out), h.unit(up)
    t = h.unit(-out if toes is None else np.asarray(toes, float))
    t = h.unit(t * math.cos(math.radians(heel)) - up * math.sin(math.radians(heel)))
    s = -h.unit(up - t * (up @ t))
    return dict(foot=np.asarray(at, float) - t * reach - s * 0.072, toes=t, sole=s)
