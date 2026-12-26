"""An owl, a vole, and a pocket gopher: bodies from rounded shapes that melt together, then feathers and fur one by one.
Sizes are those in the books: owl 26 inches, montane vole 5 inches, mountain pocket gopher 8 inches with the tail."""

import math

import bpy
import numpy as np
from skimage import measure

import kit3d as k
import mats
import plants as p
from kit_np import fbm, smooth
from plants import lin, unit


# ---------- shapes that melt together
def egg(P, at, r, R=None):
    q = P - np.asarray(at, float)
    if R is not None:
        q = q @ np.asarray(R)  # into the frame of the egg
    r = np.asarray(r, float)
    a = np.linalg.norm(q / r, axis=-1)
    b = np.linalg.norm(q / (r * r), axis=-1) + 1e-9
    return a * (a - 1) / b


def melt(a, b, w):
    h = np.clip(0.5 + 0.5 * (b - a) / w, 0, 1)
    return b * (1 - h) + a * h - w * h * (1 - h)


def surface(f, lo, hi, step):
    lo, hi = np.asarray(lo, float), np.asarray(hi, float)
    n = np.ceil((hi - lo) / step).astype(int) + 1
    ax = [lo[i] + np.arange(n[i]) * step for i in range(3)]
    G = np.stack(np.meshgrid(*ax, indexing="ij"), -1).astype("f4")
    D = np.concatenate([f(g) for g in np.array_split(G, max(1, n[0] // 24))])
    v, t, nor, _ = measure.marching_cubes(D, 0.0, spacing=(step,) * 3)
    v = v + lo
    # the faces look outward: where the distance grows
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
    n = unit(np.cross(b - a, c - a))
    m = (a + b + c) / 3
    if np.mean(f(m + n * step) - f(m - n * step)) < 0:
        t = t[:, ::-1]
    return v, t, nor


def spread(v, t, n, r, weight=None):
    """n places on a surface, evenly by area, with their normals."""
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
    m = np.cross(b - a, c - a)
    A = np.linalg.norm(m, axis=1)
    if weight is not None:
        A = A * weight((a + b + c) / 3)
    i = r.choice(len(t), n, p=A / A.sum())
    u, w = r.random((2, n))
    s = u + w > 1
    u[s], w[s] = 1 - u[s], 1 - w[s]
    return a[i] + (b[i] - a[i]) * u[:, None] + (c[i] - a[i]) * w[:, None], unit(m[i])


def ribbons(P, S, W, C):
    """Many ribbons at once. P: n x m x 3, S: sideways n x 3 or n x m x 3, W: n x m, C: n x m x 3."""
    n, m = P.shape[:2]
    S = S[:, None] if S.ndim == 2 else S
    v = np.stack([P - S * W[..., None] / 2, P + S * W[..., None] / 2], 2).reshape(-1, 3)
    i = (np.arange(n)[:, None] * 2 * m + np.arange(m - 1)[None] * 2).reshape(-1)
    f = np.stack([i, i + 1, i + 3, i + 2], 1)
    return v, f, np.repeat(C.reshape(-1, 3), 2, 0)


def colored(name, v, f, c, mat, smooth_=True):
    o = k.mesh(name, v, np.asarray(f), mat, smooth_)
    a = o.data.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="POINT")
    a.data.foreach_set("color", np.c_[c, np.ones(len(c))].astype("f4").ravel())
    return o


def turned(x=0, y=0, z=0):
    return k.turn(x, y, z)


# ---------- the owl
EYES = np.array([[-0.0405, -0.0960, 0.512], [0.0405, -0.0960, 0.512]])


def owl_shape(P):
    x = np.abs(P[..., 0])
    M = np.stack([x, P[..., 1], P[..., 2]], -1)
    d = egg(P, (0, 0.030, 0.215), (0.126, 0.108, 0.200), turned(x=-9))
    d = melt(d, egg(P, (0, 0.000, 0.155), (0.116, 0.100, 0.145)), 0.05)
    d = melt(d, egg(P, (0, 0.004, 0.365), (0.126, 0.106, 0.140)), 0.06)
    d = melt(d, egg(P, (0, 0.004, 0.500), (0.126, 0.100, 0.106)), 0.060)
    d = melt(d, egg(M, (0.108, 0.040, 0.235), (0.034, 0.080, 0.205), turned(x=-12)), 0.020)
    d = melt(d, egg(P, (0, 0.125, 0.020), (0.046, 0.020, 0.150), turned(x=-14)), 0.030)
    d = melt(d, egg(M, (0.040, -0.030, 0.040), (0.034, 0.038, 0.052)), 0.030)
    # the face: a shallow dish round each eye
    cut = egg(M, (0.044, -0.127, 0.508), (0.056, 0.040, 0.068))
    return -melt(-d, cut, 0.012)


def rings(P):
    """The face from in front: gray rings round each eye, white between the eyes, black chin, white bow tie."""
    x, z = np.abs(P[:, 0]), P[:, 2]
    rho = np.hypot((x - 0.0405) * 1.02, (z - 0.512) * 0.92)
    wob = 0.0026 * fbm(P[:, 0] * 75, z * 75, 11, 3)
    band = 0.5 + 0.5 * np.cos((rho + wob) / 0.0082 * 2 * math.pi)
    band = band * (0.62 + 0.5 * fbm(P[:, 0] * 150, z * 150, 13, 2))  # broken here and there
    c = lin("#aca79e")[None] * (1 - band[:, None]) + lin("#544e46")[None] * band[:, None]
    near = smooth(rho, 0.019, 0.011)[:, None]
    c = c * (1 - near) + lin("#2a2521") * near
    # white arcs between the eyes, like an X
    arc = np.abs(np.hypot(x - 0.052, z - 0.508) - 0.036)
    white = smooth(arc, 0.0078, 0.0030) * smooth(x, 0.036, 0.024)
    c = c * (1 - white[:, None]) + lin("#e9e4d8") * white[:, None]
    chin = smooth(np.hypot(x / 0.018, (z - 0.445) / 0.022), 1.15, 0.85)[:, None]
    c = c * (1 - chin) + lin("#171412") * chin
    tie = smooth(np.hypot((x - 0.043) / 0.027, (z - 0.4400 - (x - 0.043) * 0.20) / 0.0150), 1.2, 0.8)[:, None]
    c = c * (1 - tie) + lin("#f3efe6") * tie
    rim = smooth(rho, 0.066, 0.071)[:, None] * (z > 0.44)[:, None]
    c = c * (1 - rim) + lin("#3a332d") * rim
    return c


def in_face(P):
    x, z = np.abs(P[:, 0]), P[:, 2]
    a = np.hypot((x - 0.044) / 0.076, (z - 0.505) / 0.086)
    return (a < 1.0) & (P[:, 1] < -0.040)


def head_turn(P, yaw, pitch, tilt=0.0):
    """The head turns on the neck."""
    w = smooth(P[:, 2], 0.385, 0.455)[:, None]
    q = P - [0, 0.01, 0.43]
    R = turned(z=yaw) @ turned(x=pitch) @ turned(y=tilt)
    return P * (1 - w) + (q @ R.T + [0, 0.01, 0.43]) * w


def onto(f, P, steps=4, e=0.0015):
    """Points moved to the surface, and the direction outward there."""
    P = np.array(P, float)
    for i in range(steps):
        d = f(P)
        g = np.stack([f(P + np.eye(3)[j] * e) - f(P - np.eye(3)[j] * e) for j in range(3)], -1)
        g = unit(g)
        if i < steps - 1:
            P = P - g * np.clip(d, -0.03, 0.03)[:, None]
    return P, g


def shafts(f, P, D, L, lift, m=7):
    """The middle line of every feather, laid along the body from P in the direction D(P)."""
    C, N = [], []
    P, n = onto(f, P)
    for i in range(m):
        C.append(P + n * (0.0012 + lift * (i / (m - 1)) ** 1.3)[:, None])
        N.append(n)
        d = D(P)
        T = unit(d - n * (n * d).sum(1, keepdims=True))
        P, n = onto(f, P + T * (L / (m - 1))[:, None], 3)
    return np.stack(C, 1), np.stack(N, 1)


def barbs(C, N, wide, per_side, r, tone, soft=0.30, w0=0.0016):
    """The branches of every feather as thin ribbons: soft at the edge, open at the end."""
    n, m = C.shape[:2]
    T = unit(np.gradient(C, axis=1))
    S = unit(np.cross(T, N))
    j = np.tile(np.repeat((np.arange(per_side) + 0.5) / per_side, 2), n) * 0.97
    side = np.tile(np.array([-1.0, 1.0]), n * per_side)
    i = np.repeat(np.arange(n), 2 * per_side)
    soft = soft * r.uniform(0.7, 1.4, len(i))
    j = np.clip(j + r.normal(0, 0.25 / per_side, len(j)), 0, 1)

    def along(A, t):
        q = np.clip(t, 0, 1) * (m - 1)
        a = np.minimum(q.astype(int), m - 2)
        w = (q - a)[:, None]
        out = A[i, a] * (1 - w) + A[i, a + 1] * w
        over = np.clip(t - 1, 0, 1)[:, None]  # beyond the end
        return out + (A[i, m - 1] - A[i, m - 2]) * (m - 1) * over if A is C else out

    prof = np.clip(1 - np.abs((j - 0.55) / 0.62) ** 2.6, 0.12, 1) ** 0.6
    half = wide[i] / 2 * prof * r.uniform(0.85, 1.12, len(i))
    pts, uv = [], []
    for u in (0.0, 0.45, 1.0):
        t = j + soft * u * r.uniform(0.85, 1.15, len(i)) * (1 if u else 0)
        q = along(C, t) + along(S, t) * (side * half * u)[:, None] - along(N, t) * (0.0010 * u * u)
        pts.append(q)
        uv.append(np.stack([np.full(len(i), u), np.minimum(t, 1.2)], -1))
    P, uv = np.stack(pts, 1), np.stack(uv, 1)
    side_ = unit(along(T, j) + r.normal(0, 0.10, (len(i), 3)))
    W = np.array([1.0, 0.95, 0.25])[None] * w0 * np.ones((len(i), 1))
    return ribbons(P, side_, W, tone(uv, i, P))


def plume_material():
    return mats.tinted("plume", 0.75, 0.12, 0.0, 0.15)


def owl(at, yaw, head=(0, 0), scale=1.0, seed=3):
    r = np.random.default_rng(seed)
    v, t, n = surface(owl_shape, (-0.19, -0.16, -0.16), (0.19, 0.20, 0.64), 0.0036)
    body = turned(z=yaw)

    def world(P):
        return head_turn(P, *head) @ body.T * scale + at

    face = in_face(v)
    c = np.where(face[:, None], rings(v), lin("#5d574e")[None])
    m = plume_material()
    colored("owl", world(v), t, c, m)
    # ---------- feathers of the body
    pale, mid, dark = lin("#c3bcb0"), lin("#8b8478"), lin("#2b2622")

    def soft_gray(strength, rate):
        """Gray, a dark streak along the shaft, and uneven bars. strength: of the streak, one for each feather"""

        def tone(uv, i, P):
            u, s_ = uv[..., 0], uv[..., 1]
            own = r.uniform(0.66, 1.30, len(strength))[i][:, None]
            ph = r.uniform(0, 6.28, len(strength))[i][:, None]
            w = 0.5 + 0.5 * np.cos(s_ * rate * 6.283 + ph)
            c_ = (mid * (1 - 0.75 * w[..., None]) + pale * 0.75 * w[..., None]) * own[..., None]
            k_ = strength[i][:, None] * smooth(u, 0.52, 0.08) * smooth(s_, 0.12, 0.45)
            c_ = c_ * (1 - k_[..., None]) + dark * k_[..., None]
            d_, l_ = markings(P)
            c_ = c_ * (1 - l_[..., None]) + lin("#e4dfd5") * l_[..., None]
            c_ = c_ * (1 - d_[..., None]) + lin("#2f2923") * d_[..., None]
            x_ = np.abs(P[..., 0])  # the white bow tie under the face
            tie = smooth(
                np.hypot((x_ - 0.040) / 0.030, (P[..., 2] - 0.4285 - (x_ - 0.040) * 0.25) / 0.0165), 1.15, 0.75
            ) * smooth(P[..., 1], -0.03, -0.06)
            c_ = c_ * (1 - tie[..., None]) + lin("#f1ede4") * tie[..., None]
            return c_ * (0.50 + 0.50 * smooth(s_, 0.0, 0.55))[..., None]

        return tone

    def markings(P):
        """Dark streaks that run down the breast, bars below them, white flecks: over many feathers."""
        th = np.arctan2(P[..., 0], -P[..., 1]) * 0.12
        z = P[..., 2]
        streak = fbm(th * 88 + 5, z * 21, 91, 3)
        bars = np.sin(z * 210 + 5 * fbm(th * 30, z * 30, 92, 2)) * 0.5 + 0.5
        fleck = fbm(th * 120, z * 85, 93, 2)
        up_ = smooth(z, 0.20, 0.30)
        d = smooth(streak, 0.03, 0.26) * (0.35 + 0.65 * up_) * (0.80 - 0.40 * smooth(z, 0.33, 0.43))
        d = np.maximum(d, 0.55 * bars * (1 - 0.75 * up_) * smooth(streak, -0.25, 0.05))
        l = smooth(fleck, 0.14, 0.32) * (1 - d) * 0.75
        return (
            d * smooth(z, 0.47, 0.42)
            + 0.45 * smooth(fbm(P[..., 0] * 95, z * 95 + P[..., 1] * 60, 94, 2), 0.0, 0.2) * smooth(z, 0.42, 0.47),
            l,
        )

    def barred(rate):
        def tone(uv, i, P):
            u, s_ = uv[..., 0], uv[..., 1]
            w = smooth(np.cos(s_ * rate * 6.283 + 0.7 * u), -0.10, 0.40)[..., None]
            c_ = lin("#a0978a") * w + lin("#3a332d") * (1 - w)
            return (
                c_
                * np.linspace(0.85, 1.12, int(i.max()) + 1)[i][:, None, None]
                * (0.75 + 0.25 * r.random((len(u), 1, 1)))
            )

        return tone

    def down(P):
        """Down the body, and round the face backward."""
        z = P[:, 2]
        d = np.stack([0 * z, 0.10 + 0 * z, -1 + 0 * z], -1)
        o = np.stack([np.clip(P[:, 0] / 0.035, -1, 1) * 0.55, 0.9 + 0 * z, (z - 0.49) * 6], -1)
        w = (smooth(z, 0.425, 0.465) * 0.85)[:, None]
        return d * (1 - w) + o * w

    P, _ = spread(v, t, 6400, r)
    P = P[~in_face(P) & (P[:, 2] > -0.12)]
    P = P[np.argsort(P[:, 2])]
    more, _ = spread(v, t, 1500, r, lambda q: ((q[:, 2] > 0.375) & (q[:, 2] < 0.470)).astype(float))
    more = more[~in_face(more)]
    crown, _ = spread(
        v, t, 900, r, lambda q: ((q[:, 2] > 0.545) & (q[:, 1] < 0.0) & (np.abs(q[:, 0]) < 0.06)).astype(float)
    )
    P = np.concatenate([P, more, crown[~in_face(crown)]])
    P = P[np.argsort(P[:, 2])]
    top_ = P[:, 2] > 0.440
    L = np.where(top_, 0.019, 0.040) * r.uniform(0.8, 1.25, len(P))
    L = np.where((P[:, 2] < 0.10) & (P[:, 1] < 0.03), 0.026, L)
    C, N = shafts(owl_shape, P, down, L, np.where(top_, 0.003, 0.0055) * r.uniform(0.5, 1.6, len(P)))
    chest = smooth(P[:, 2], 0.44, 0.38) * smooth(P[:, 2], 0.08, 0.22) * smooth(-P[:, 1], -0.03, 0.03)
    strength = np.clip(0.35 + 0.60 * chest + r.normal(0, 0.12, len(P)), 0.05, 0.96)
    fv, ff, fc = barbs(C, N, L * 0.62, 17, r, soft_gray(strength, 2.1), 0.42, 0.0013)
    colored("feathers", world(fv), ff, fc, m)
    # ---------- long feathers: wings and tail, laid along the body
    A, Ls = [], []
    for s in (-1, 1):
        for n_, L0, z0 in ((10, 0.215, 0.250), (9, 0.165, 0.300), (8, 0.110, 0.345)):
            q = np.linspace(0, 1, n_)
            A.append(np.stack([s * (0.140 - 0.045 * q), -0.020 + 0.115 * q, z0 - 0.035 * q], -1))
            Ls.append(L0 * r.uniform(0.94, 1.05, n_))
    A, Ls = np.concatenate(A), np.concatenate(Ls)
    C, N = shafts(
        owl_shape,
        A,
        lambda P: np.stack([-0.10 * np.sign(P[:, 0]), 0.22 + 0 * P[:, 0], -1 + 0 * P[:, 0]], -1),
        Ls,
        np.full(len(A), 0.007),
        12,
    )
    C = C + N * 0.004
    fv, ff, fc = barbs(C, N, np.where(Ls > 0.13, 0.034, 0.030), 58, r, barred(5.0), 0.14, 0.0046)
    colored("wing", world(fv), ff, fc, m)
    q = np.linspace(-1, 1, 9)
    A = np.stack([q * 0.026, 0.150 - 0.012 * np.abs(q), 0.080 + 0 * q], -1)
    C, N = shafts(
        owl_shape,
        A,
        lambda P: np.stack([P[:, 0] * 1.5, 0.22 + 0 * P[:, 0], -1 + 0 * P[:, 0]], -1),
        np.full(9, 0.235),
        np.full(9, 0.006),
        12,
    )
    for side_ in (0.0, -0.030):  # seen from behind and from in front
        fv, ff, fc = barbs(C + [0, side_, 0], N, np.full(9, 0.036), 58, r, barred(6.0), 0.12, 0.0050)
        colored("tail", world(fv), ff, fc, m)
    # ---------- the face: fine feathers that run outward from each eye
    P, N = spread(v, t, 26000, r, lambda q: in_face(q).astype(float))
    e = EYES[(P[:, 0] > 0).astype(int)]
    out = P - e
    out[:, 1] *= 0.3
    T = unit(out - N * (out * N).sum(1, keepdims=True))
    L = r.uniform(0.006, 0.011, len(P))[:, None, None]
    s = np.linspace(0, 1, 4)[None, :, None]
    Q = P[:, None] + T[:, None] * L * s + N[:, None] * L * 0.30 * s
    col = rings(Q.reshape(-1, 3)).reshape(Q.shape) * r.uniform(0.8, 1.2, len(P))[:, None, None]
    fv, ff, fc = ribbons(
        Q,
        unit(np.cross(N, T) + r.normal(0, 0.3, P.shape)),
        np.array([0.0012, 0.0011, 0.0008, 0.0002])[None] * np.ones((len(P), 1)),
        col,
    )
    colored("face", world(fv), ff, fc, m)
    # a ruff of short feathers round the face
    a = np.linspace(0, 2 * math.pi, 260)
    # ---------- eyes and bill
    iris = k.Nodes("iris")
    lc = iris.n("Attribute", attribute_name="Col").outputs["Color"]
    iris = iris.done(lc, 0.06, None, 0.0, Coat_Weight=1.0, Coat_Roughness=0.02)
    for e in EYES:
        b = p.B()
        look = unit([e[0] * 1.6, -1.0, -0.02])
        b.ball((0, 0, 0), 0.0125, (0, 0, 0), look, 0, 22, 32)
        q = np.concatenate(b.v)
        ang = np.degrees(np.arccos(np.clip(unit(q) @ look, -1, 1)))
        ce = np.where(
            (ang < 21)[:, None], lin("#050505"), np.where((ang < 41)[:, None], lin("#f2c312"), lin("#0c0a09"))
        )
        tri = [q_ for q_ in b.f if len(q_) == 3]
        quad = np.array([q_ for q_ in b.f if len(q_) == 4])
        W_ = world(q * 0.92 + e + [0, 0.0128, 0])
        colored("eye", W_, quad, ce, iris)
        colored("eye2", W_, np.array(tri), ce, iris)
    b = p.B()
    P_ = np.array([[0, -0.092, 0.494], [0, -0.108, 0.487], [0, -0.116, 0.474], [0, -0.112, 0.460]])
    b.stem(k.spline(P_, 5), np.linspace(1, 0.05, 16) * 0.0080, lin("#c9b04a"), 12, 0)
    bill = k.plain("bill", tuple(lin("#cdb348")), 0.35)
    k.mesh("bill", world(np.concatenate(b.v)), b.f, bill)
    # white bristles over the bill
    n_ = 700
    x = r.normal(0, 0.007, n_)
    P = np.stack([x, -0.099 + 0 * x, 0.498 + r.normal(0, 0.012, n_)], -1)
    d = unit(np.stack([x * 40, -1.4 + 0 * x, -0.9 + 0 * x], -1) + r.normal(0, 0.25, (n_, 3)))
    Q = P[:, None] + d[:, None] * np.linspace(0, 1, 4)[None, :, None] * r.uniform(0.008, 0.016, n_)[:, None, None]
    fv, ff, fc = ribbons(
        Q,
        unit(np.cross(d, [0, 0, 1.0])),
        np.array([0.0009, 0.0008, 0.0006, 0.0002])[None] * np.ones((n_, 1)),
        np.broadcast_to(lin("#d8d2c4"), Q.shape) * r.uniform(0.7, 1.1, n_)[:, None, None],
    )
    colored("bristles", world(fv), ff, fc, m)
    # ---------- toes with claws on the perch
    claw = k.plain("claw", tuple(lin("#1c1815")), 0.35)
    for s in (-1, 1):
        for a in (-0.55, -0.15, 0.30):
            b = p.B()
            o = np.array([math.sin(a) * 0.6, -1, 0])
            c0 = np.array([s * 0.038 + a * 0.02, -0.036, 0.008])
            Q = np.array([c0, c0 + o * 0.022 + [0, 0, 0.006], c0 + o * 0.040 + [0, 0, 0.001]])
            b.stem(k.spline(Q, 5), np.linspace(0.0105, 0.0075, 11), lin("#a39b8e"), 9, 0)
            colored("toe", world(np.concatenate(b.v)), np.array(b.f), np.concatenate(b.c), m)
            Q = np.array(
                [c0 + o * 0.040 + [0, 0, 0.002], c0 + o * 0.054 + [0, 0, -0.004], c0 + o * 0.056 + [0, 0, -0.022]]
            )
            b = p.B()
            b.stem(k.spline(Q, 5), np.linspace(0.0046, 0.0004, 11), lin("#1c1815"), 8, 0)
            k.mesh("claw", world(np.concatenate(b.v)), b.f, claw)


# ---------- small mammals
def fur(v, t, n, r, comb, length, tones, belly, world, m, wide=0.00016, lift=0.35, skip=None):
    """Hair by hair. comb: the direction it lies in; tones: root, middle, tip"""
    P, N = spread(v, t, n, r)
    if skip is not None:
        q = ~skip(P)
        P, N = P[q], N[q]
    D = comb(P)
    T = unit(D - N * (D * N).sum(1, keepdims=True) + r.normal(0, 0.16, P.shape))
    L = length(P) * r.uniform(0.7, 1.25, len(P))
    s = np.linspace(0, 1, 5)[None, :, None]
    a = lift * r.uniform(0.6, 1.4, len(P))[:, None, None]
    Q = (
        P[:, None]
        + (T[:, None] * s * np.cos(a * (1 - s * 0.7)) + N[:, None] * s * np.sin(a) * (1 - 0.45 * s)) * L[:, None, None]
    )
    g = smooth(s, 0.1, 0.6)
    c = lin(tones[0]) * (1 - g) + lin(tones[1]) * g
    tip = smooth(s, 0.72, 1.0) * (r.random(len(P)) < 0.45)[:, None, None]
    c = c * (1 - tip) + lin(tones[2]) * tip
    b = belly(P)[:, None, None]
    c = c * (1 - b) + lin(tones[3]) * b * (0.6 + 0.4 * g)
    c = c * r.uniform(0.72, 1.28, len(P))[:, None, None]
    side = unit(np.cross(T, N) + r.normal(0, 0.5, P.shape))
    fv, ff, fc = ribbons(Q, side, np.array([1, 1.1, 1, 0.7, 0.12])[None] * wide * 2 * np.ones((len(P), 1)), c)
    colored("fur", world(fv), ff, fc, m)


def bead(at, r_, world, color="#050404"):
    b = p.B()
    b.ball(at, r_, lin(color), (0, 0, 1), 0, 10, 14)
    m = bpy.data.materials.get("bead") or k.plain("bead", tuple(lin(color)), 0.05)
    k.mesh("bead", world(np.concatenate(b.v)), b.f, m)


def vole(at, yaw=0.0, scale=1.0, seed=5, hairs=110000, pitch=0.0):
    """A montane vole, its nose toward -x. Lengths in meters."""
    r = np.random.default_rng(seed)

    def f(P):
        Y = np.abs(P[..., 1])
        M = np.stack([P[..., 0], Y, P[..., 2]], -1)
        d = egg(P, (0.022, 0, 0.0275), (0.036, 0.0240, 0.0255))
        d = melt(d, egg(P, (-0.010, 0, 0.0265), (0.030, 0.0205, 0.0220)), 0.012)
        d = melt(d, egg(P, (-0.038, 0, 0.0265), (0.0225, 0.0175, 0.0180)), 0.010)
        d = melt(d, egg(P, (-0.0560, 0, 0.0205), (0.0110, 0.0100, 0.0098)), 0.008)
        d = melt(d, egg(M, (-0.0285, 0.0135, 0.0420), (0.0026, 0.0052, 0.0072)), 0.002)
        d = melt(d, egg(M, (-0.0220, 0.0130, 0.0065), (0.0065, 0.0050, 0.0080)), 0.005)
        return melt(d, egg(M, (0.0300, 0.0160, 0.0070), (0.0110, 0.0065, 0.0085)), 0.006)

    v, t, n = surface(f, (-0.075, -0.034, -0.008), (0.066, 0.034, 0.060), 0.0009)
    R = turned(z=yaw) @ turned(y=pitch)
    world = lambda P: np.asarray(P) @ R.T * scale + at
    m = mats.tinted("fur", 0.6, 0.18, 0.0, 0.25)
    colored("vole", world(v), t, np.broadcast_to(lin("#4a3b2c"), v.shape), m)
    comb = lambda P: np.stack(
        [np.where(P[:, 0] < -0.052, 0.8, 1.0), 0.5 * P[:, 1] / 0.02 * 0.3, -0.42 * np.ones(len(P))], -1
    )
    length = lambda P: 0.0026 + 0.0048 * smooth(P[:, 0], -0.056, -0.012)
    belly = lambda P: smooth(P[:, 2], 0.0120, 0.0020) * 0.45
    ear = np.array([-0.0285, 0.0150, 0.0440])
    eye = np.array([-0.0470, 0.0150, 0.0310])

    def bare(P):
        q = np.stack([P[:, 0], np.abs(P[:, 1]), P[:, 2]], -1)
        return (np.linalg.norm(q - eye, axis=1) < 0.0024) | (np.linalg.norm((q - ear) / [1, 1.2, 1.4], axis=1) < 0.0036)

    fur(
        v, t, hairs, r, comb, length, ("#3a342e", "#7d694f", "#1c1815", "#a3988a"), belly, world, m, 0.00009, 0.34, bare
    )
    for s in (-1, 1):
        bead((-0.0470, s * 0.0143, 0.0310), 0.0023, world)
    b = p.B()
    b.ball((-0.0672, 0, 0.0222), (0.0017, 0.0019), lin("#6b4a42"), (0, 0, 1), 0, 6, 8)
    P = k.spline([[0.055, 0, 0.018], [0.072, 0.004, 0.010], [0.092, 0.002, 0.006], [0.106, -0.004, 0.0055]], 5)
    b.stem(P, np.linspace(0.0017, 0.0005, len(P)), lin("#5b4938"), 7, 0)
    for s in (-1, 1):  # feet
        for x, L in ((-0.030, 0.0085), (0.018, 0.0140)):
            for j in (-0.4, 0, 0.4):
                a = np.array([x, s * 0.0150, 0.0022])
                b.stem(
                    np.array([a, a + [-L * 0.6, s * j * 0.004, -0.0002], a + [-L, s * j * 0.007, -0.0012]]),
                    [0.0014, 0.0010, 0.0004],
                    lin("#8a6f63"),
                    6,
                    0,
                )
    skin = mats.build("vole_skin", b, [m] * 4)
    o = mats.place(skin, at, 0, scale)
    o.rotation_euler = (0, math.radians(pitch), math.radians(yaw))
    # whiskers
    n_ = 34
    s = np.where(r.random(n_) < 0.5, -1, 1)
    A = np.stack([-0.0600 + r.normal(0, 0.0015, n_), s * 0.0062, 0.0195 + r.normal(0, 0.0015, n_)], -1)
    d = unit(np.stack([-0.25 + r.normal(0, 0.45, n_), s * 1.0, r.normal(0.1, 0.35, n_)], -1))
    q = np.linspace(0, 1, 5)[None, :, None]
    Q = A[:, None] + d[:, None] * q * 0.020 + np.array([0.3, 0, -0.35]) * 0.010 * q**2
    fv, ff, fc = ribbons(
        Q,
        unit(np.cross(d, [0, 0, 1.0])),
        np.array([1, 0.9, 0.7, 0.5, 0.1])[None] * 0.00012 * np.ones((n_, 1)),
        np.broadcast_to(lin("#cfc4b2"), Q.shape),
    )
    colored("whiskers", world(fv), ff, fc, m)


def gopher(at, yaw=0.0, scale=1.0, seed=8, hairs=110000, pitch=0.0):
    """A mountain pocket gopher, its nose toward -x: long front claws, teeth in front of the lips, tiny eyes and ears."""
    r = np.random.default_rng(seed)

    def f(P):
        Y = np.abs(P[..., 1])
        M = np.stack([P[..., 0], Y, P[..., 2]], -1)
        d = egg(P, (0.040, 0, 0.036), (0.056, 0.0330, 0.0330))
        d = melt(d, egg(P, (-0.010, 0, 0.038), (0.044, 0.0310, 0.0310)), 0.018)
        d = melt(d, egg(P, (-0.052, 0, 0.038), (0.0330, 0.0255, 0.0250)), 0.014)
        d = melt(d, egg(M, (-0.054, 0.0165, 0.0280), (0.0200, 0.0120, 0.0130)), 0.010)  # full cheeks
        d = melt(d, egg(P, (-0.080, 0, 0.034), (0.0130, 0.0130, 0.0125)), 0.010)
        d = melt(d, egg(M, (-0.040, 0.0265, 0.0130), (0.0110, 0.0085, 0.0160)), 0.008)
        d = melt(d, egg(M, (-0.038, 0.0225, 0.0545), (0.0040, 0.0022, 0.0042)), 0.003)
        return melt(d, egg(M, (0.052, 0.0220, 0.0120), (0.0170, 0.0100, 0.0130)), 0.008)

    v, t, n = surface(f, (-0.100, -0.046, -0.008), (0.104, 0.046, 0.080), 0.0013)
    R = turned(z=yaw) @ turned(y=pitch)
    world = lambda P: np.asarray(P) @ R.T * scale + at
    m = bpy.data.materials.get("fur") or mats.tinted("fur", 0.6, 0.18, 0.0, 0.25)
    colored("gopher", world(v), t, np.broadcast_to(lin("#5a4028"), v.shape), m)
    comb = lambda P: np.stack([np.ones(len(P)), 0.2 * P[:, 1] / 0.03, -0.34 * np.ones(len(P))], -1)
    length = lambda P: 0.0028 + 0.0052 * smooth(P[:, 0], -0.080, -0.030)
    belly = lambda P: smooth(P[:, 2], 0.020, 0.008)
    fur(
        v,
        t,
        hairs,
        r,
        comb,
        length,
        ("#4a4038", "#8f6a42", "#4e3520", "#b09878"),
        belly,
        world,
        m,
        0.00012,
        0.24,
        lambda P: (
            np.linalg.norm(np.stack([P[:, 0], np.abs(P[:, 1]), P[:, 2]], -1) - [-0.0640, 0.0215, 0.0485], axis=1)
            < 0.0030
        ),
    )
    for s in (-1, 1):
        bead((-0.0640, s * 0.0205, 0.0485), 0.0022, world)
    b = p.B()
    b.ball((-0.0922, 0, 0.0375), (0.0028, 0.0024), lin("#a87a70"), (0, 0, 1), 0, 6, 8)
    for s in (-1, 1):  # two yellow teeth above, two below
        b.stem(
            np.array([[-0.0840, s * 0.0017, 0.0290], [-0.0905, s * 0.0017, 0.0262], [-0.0900, s * 0.0017, 0.0212]]),
            [0.0017, 0.0016, 0.0009],
            lin("#e0b45a"),
            7,
            0,
        )
        b.stem(
            np.array([[-0.0790, s * 0.0015, 0.0185], [-0.0850, s * 0.0015, 0.0180], [-0.0875, s * 0.0015, 0.0212]]),
            [0.0016, 0.0015, 0.0008],
            lin("#e6bd68"),
            7,
            0,
        )
        for j in range(5):
            a = np.array([-0.046, s * (0.0250 + 0.0022 * (j - 2)), 0.0060])
            L = [0.011, 0.018, 0.021, 0.018, 0.010][j]
            b.stem(
                k.spline(
                    [a, a + [-L * 0.55, s * (j - 2) * 0.0010, 0.0035], a + [-L, s * (j - 2) * 0.0018, -0.0035]], 4
                ),
                np.linspace(0.0016, 0.0004, 9),
                lin("#d9c7a6"),
                6,
                0,
            )
            a = np.array([0.036, s * (0.0240 + 0.0022 * (j - 2)), 0.0030])
            b.stem(
                np.array([a, a + [-0.010, 0, 0.001], a + [-0.017, 0, -0.002]]),
                [0.0017, 0.0014, 0.0004],
                lin("#c39f8c"),
                6,
                0,
            )
    P = k.spline([[0.092, 0, 0.026], [0.112, 0.004, 0.016], [0.136, 0.0, 0.010], [0.158, -0.006, 0.010]], 5)
    b.stem(P, np.linspace(0.0042, 0.0014, len(P)), lin("#b08a78"), 9, 0)
    o = mats.place(mats.build("gopher_skin", b, [m] * 4), at, 0, scale)
    o.rotation_euler = (0, math.radians(pitch), math.radians(yaw))
    n_ = 40
    s = np.where(r.random(n_) < 0.5, -1, 1)
    A = np.stack([-0.0850 + r.normal(0, 0.002, n_), s * 0.0090, 0.0330 + r.normal(0, 0.003, n_)], -1)
    d = unit(np.stack([-0.3 + r.normal(0, 0.4, n_), s * 1.0, r.normal(0.1, 0.35, n_)], -1))
    q = np.linspace(0, 1, 5)[None, :, None]
    Q = A[:, None] + d[:, None] * q * 0.020
    fv, ff, fc = ribbons(
        Q,
        unit(np.cross(d, [0, 0, 1.0])),
        np.array([1, 0.9, 0.7, 0.5, 0.1])[None] * 0.00014 * np.ones((n_, 1)),
        np.broadcast_to(lin("#d8ccb8"), Q.shape),
    )
    colored("whiskers", world(fv), ff, fc, m)
