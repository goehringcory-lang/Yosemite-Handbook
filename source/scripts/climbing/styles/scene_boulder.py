"""Bouldering: a climber on a granite boulder among pines, pads below, and a spotter."""

from stage import *
import bpy

sc = k.start(2000, 1000, 64)
g.mats()
r = np.random.default_rng(11)


# ---------- the boulder: its face looks to the left and leans over the pads
def profile(x, z):
    """The top of the rock rounds away, its foot goes into the ground."""
    top = 3.95 + 0.25 * k.fbm(x * 0.5, 2.0, 81, 3)
    d = -1.9 * k.smooth(z, top - 0.75, top + 0.9) ** 1.4
    d = d - 0.30 * k.smooth(z, 0.55, -0.1)
    d = d + 0.20 * k.smooth(z + 0.30 * x + 0.10 * k.fbm(x * 1.3, 4.0, 82, 4), 1.62, 1.72) * k.smooth(
        x, 2.6, 0.9
    )  # a shelf that runs across
    d = d - 0.16 * k.smooth(x - 1.35 + 0.10 * k.fbm(z * 1.2, 1.0, 83, 4), -0.02, 0.03)
    return d


W = rock.Wall(
    x=(-0.95, 4.6),
    z=(-0.35, 5.4),
    step=0.014,
    relief=0.17,
    seed=33,
    edge={'l': 0.32},
    sheets=(8, 0.34, 0.03),
    back=3.6,
    tilt=-9,
    more=profile,
    warmth=0.55,
    streaks=0.55,
    lichen=0.75,
)
W.build(rock.granite(cracks=0.0))
F = Face(W)
say('rock')


# ---------- the ground: needles, cones, stones
def hill(x, y):
    return (
        0.10 * k.fbm(np.asarray(x) * 0.25, np.asarray(y) * 0.25, 5, 3)
        + 0.02 * k.fbm(np.asarray(x) * 2.1, np.asarray(y) * 2.1, 6, 4)
        - 0.03
    )


xs = np.concatenate([np.linspace(-40, -9, 90), np.linspace(-9, 6, 420)[1:], np.linspace(6, 14, 30)[1:]])
ys = np.concatenate([np.linspace(-9, 5, 380), np.linspace(5, 60, 120)[1:]])
X, Y = np.meshgrid(xs, ys)
i = np.arange(X.size).reshape(X.shape)
f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
q = k.Nodes('duff')
w = q.at('Object')
c1 = q.mix(q.ramp(q.noise(w, 2.2, 6), 0.35, 0.65), (0.135, 0.085, 0.050), (0.24, 0.155, 0.090))
st = q.noise(q.at('Object', (1, 0.12, 1), (0, 0, 0.6)), 85, 3, 0.7)
st2 = q.noise(q.at('Object', (0.12, 1, 1), (0, 0, 0.3)), 85, 3, 0.7)
st = q.math('MAXIMUM', st, st2)
c1 = q.mix(q.ramp(st, 0.55, 0.72), c1, (0.40, 0.27, 0.155))
c1 = q.mix(q.math('MULTIPLY', q.ramp(q.noise(w, 0.55, 4), 0.55, 0.70), 0.55), c1, (0.10, 0.115, 0.045))
ground = q.done(c1, 0.95, q.bump(st, 0.9, 0.02))
k.mesh('ground', np.stack([X, Y, hill(X, Y)], -1).reshape(-1, 3), f, ground)


def scatter(n, box, make, name, mat, zoff=0.0, keep=None):
    V, Q, c0 = [], [], 0
    x, y = r.uniform(box[0], box[1], n), r.uniform(box[2], box[3], n)
    z = hill(x, y)
    for a, b, z_ in zip(x, y, z):
        if keep and not keep(a, b):
            continue
        v, f = make()
        V.append(v + [a, b, z_ + zoff])
        Q += [tuple(i + c0 for i in t) for t in f]
        c0 += len(v)
    return k.mesh(name, np.concatenate(V), Q, mat, False)


def needles():
    """A few needles that grew together."""
    a, L, lift = r.uniform(0, 6.283), r.uniform(0.10, 0.19), r.uniform(0.0, 0.10)
    V, Q = [], []
    for j in range(3):
        b = a + r.normal(0, 0.10)
        d = np.array([math.cos(b), math.sin(b), lift])
        s = np.array([-math.sin(b), math.cos(b), 0]) * 0.0011
        n = len(V)
        V += [s, -s, d * L * 0.5 - s * 1.0 + [0, 0, 0.006], d * L * 0.5 + s + [0, 0, 0.006], d * L]
        Q += [(n, n + 1, n + 2, n + 3), (n + 3, n + 2, n + 4)]
    return np.array(V) + [0, 0, 0.004], Q


scatter(15000, (-6.5, 3.2, -6.5, 1.5), needles, 'needles', k.plain('needles', (0.36, 0.215, 0.105), 0.8))
scatter(4500, (-6.5, 3.2, -6.5, 1.5), needles, 'old needles', k.plain('old needles', (0.52, 0.41, 0.27), 0.8))


def stone():
    v, f, _ = rock.boulder((1, 1, 0.6), int(r.integers(1e6)), 9, 6, 0.14)
    s = 10 ** r.uniform(-1.75, -0.75)
    return v * s, [tuple(t) for t in f]


o = scatter(170, (-8, 3.0, -6.5, 5), stone, 'stones', k.plain('stones', (0.30, 0.285, 0.26), 0.9))


def fern():
    V, Q = [], []
    for j in range(r.integers(7, 12)):
        a, L, up = r.uniform(0, 6.283), r.uniform(0.12, 0.34), r.uniform(0.7, 2.2)
        d = np.array([math.cos(a), math.sin(a), 0])
        s = np.array([-math.sin(a), math.cos(a), 0]) * 0.006
        n = len(V)
        p = [np.zeros(3), d * L * 0.4 + [0, 0, L * up * 0.42], d * L + [0, 0, L * up * 0.45]]
        V += [p[0] + s, p[0] - s, p[1] - s * 1.3, p[1] + s * 1.3, p[2]]
        Q += [(n, n + 1, n + 2, n + 3), (n + 3, n + 2, n + 4)]
    return np.array(V), Q


green = k.plain('grass', (0.10, 0.155, 0.045), 0.8)
scatter(
    420,
    (-9, 4.0, -3.5, 14),
    fern,
    'grass',
    green,
    keep=lambda x, y: k.fbm(x * 0.5, y * 0.5, 91, 3) > 0.12 and not (-3.2 < x < 2 and -3.3 < y < 0.4),
)

# ---------- trees: trunks with plates of bark, branches with sprays of needles
q = k.Nodes('bark')
w = q.at('Object', (1, 1, 0.28))
cr = q.cells(w, 9.0, 'DISTANCE_TO_EDGE')
pl = q.ramp(cr, 0.02, 0.16)
co = q.mix(q.ramp(q.noise(q.at('Object'), 5, 6), 0.3, 0.7), (0.235, 0.120, 0.062), (0.36, 0.215, 0.125))
co = q.mix(pl, (0.030, 0.022, 0.018), co)
bark = q.done(co, 0.92, q.bump(q.math('ADD', pl, q.math('MULTIPLY', q.noise(w, 60, 5), 0.25)), 1.0, 0.05))
leaf = k.Nodes('leaf')
lc = leaf.mix(
    leaf.ramp(leaf.noise(leaf.at('Object'), 1.3, 3), 0.35, 0.65), (0.030, 0.060, 0.020), (0.085, 0.125, 0.040)
)
b1 = leaf.n('BsdfDiffuse')
leaf.put(lc, b1.inputs[0])
b2 = leaf.n('BsdfTranslucent')
leaf.put(leaf.mix(0.5, lc, (0.20, 0.26, 0.05)), b2.inputs[0])
ms = leaf.n('MixShader')
ms.inputs[0].default_value = 0.35
leaf.put(b1.outputs[0], ms.inputs[1])
leaf.put(b2.outputs[0], ms.inputs[2])
om = leaf.n('OutputMaterial')
leaf.put(ms.outputs[0], om.inputs[0])


def spray(seed):
    """A branch tip with long needles, pointing along +x, 1 m long."""
    s = np.random.default_rng(seed)
    V, Q = [], []
    twigs = [(np.zeros(3), np.array([1.0, 0, 0.05]), 1.0)]
    for j in range(9):
        t = s.uniform(0.15, 0.9)
        a = s.uniform(0.4, 1.0) * s.choice([-1, 1])
        twigs.append(
            (
                np.array([t, 0, t * 0.05]),
                np.array([math.cos(a), math.sin(a), s.uniform(-0.1, 0.3)]),
                0.5 * (1.1 - t) + 0.15,
            )
        )
    for p, d, L in twigs:
        d = d / np.linalg.norm(d)
        for u in np.arange(0.15, 1.0, 0.075 / max(L, 0.2)):
            at = p + d * L * u
            for m in range(7):
                a = s.uniform(0, 6.283)
                e = np.cross(d, [0, 0, 1.0])
                e /= np.linalg.norm(e)
                n_ = np.cross(d, e)
                o_ = d * s.uniform(0.35, 0.9) + (e * math.cos(a) + n_ * math.sin(a)) * s.uniform(0.6, 1.0)
                o_ /= np.linalg.norm(o_)
                l_ = s.uniform(0.11, 0.18)
                sd = np.cross(o_, [0.3, 0.2, 0.9])
                sd = sd / np.linalg.norm(sd) * 0.0035
                c0 = len(V)
                V += [at - sd, at + sd, at + o_ * l_]
                Q.append((c0, c0 + 1, c0 + 2))
    return np.array(V), np.array(Q)


sprays = []
for j in range(4):
    v, f_ = spray(100 + j)
    o = k.mesh(f'spray{j}', v, f_, leaf.m, False)
    o.location = (0, 0, -50)
    sprays.append(o)


def tree(x, y, h_, r0, low, dense=1.0, lean=0.0, seed=0, crown=0.30):
    s = np.random.default_rng(seed + int(abs(x) * 100))
    z = np.linspace(-0.3, h_, 46)
    n = 40
    a = np.arange(n) / n * 2 * math.pi
    A, Z = np.meshgrid(a, z)
    R = r0 * (1 - (Z.clip(0) / h_) ** 1.25 * 0.92) * (1 + 0.45 * np.exp(-Z.clip(0) / 0.35))
    R = R * (1 + 0.05 * k.fbm(A * 2.5 / math.pi * 2, Z * 1.2, seed + 3, 3))
    P = np.stack([x + R * np.cos(A) + lean * Z.clip(0) ** 1.3 * 0.02, y + R * np.sin(A), Z + float(hill(x, y))], -1)
    i = np.arange(P.shape[0] * n).reshape(P.shape[0], n)
    f = np.stack([i[:-1], np.roll(i[:-1], -1, 1), np.roll(i[1:], -1, 1), i[1:]], -1).reshape(-1, 4)
    k.mesh('trunk', P.reshape(-1, 3), f, bark)
    m = int((h_ - low) * 3.4 * dense)
    for j in range(m):
        t = (j + s.random()) / m
        zz = low + (h_ - low) * t
        a = s.uniform(0, 6.283)
        L = (h_ * crown) * (1 - t) ** 0.8 * s.uniform(0.6, 1.1) * 0.55 + 0.4
        p0 = np.array([x + lean * zz**1.3 * 0.02, y, zz + float(hill(x, y))])
        d = np.array([math.cos(a), math.sin(a), s.uniform(-0.25, 0.10)])
        pts = [p0, p0 + d * L * 0.5 + [0, 0, 0.04 * L], p0 + d * L + [0, 0, 0.10 * L]]
        c_ = k.spline(pts, 4)
        v, ff = k.tube(c_, np.linspace(0.022 + 0.012 * L, 0.008, len(c_)), 6)
        k.mesh('branch', v, ff, bark)
        for u in np.linspace(0.35, 1.0, max(2, int(L * 3.0))):
            q_ = pts[0] + d * L * u + [0, 0, 0.10 * L * u * u]
            for sd in (-0.8, 0.0, 0.8) if u < 0.99 else (0.0,):
                src = sprays[s.integers(4)]
                o = bpy.data.objects.new('needles', src.data)
                sc.collection.objects.link(o)
                e = s.uniform(0.55, 1.0)
                o.scale = (e, e, e)
                o.location = q_
                o.rotation_euler = (s.uniform(-0.5, 0.5), s.uniform(-0.35, 0.15), a + sd + s.uniform(-0.3, 0.3))


# the camera looks to the right along the face: rock at the right, forest at the left
CAM, AIM = (7.3, -5.6, 2.05), (-0.30, -0.70, 1.72)
say('ground')
trees = [
    (-3.9, 3.4, 26, 0.42, 7.5, 0.55),
    (-6.8, 0.6, 30, 0.50, 8.5, 0.5),
    (-8.2, 5.4, 24, 0.34, 5.0, 0.7),
    (-5.2, 7.6, 22, 0.30, 4.5, 0.8),
    (-11.5, 2.2, 28, 0.44, 5.5, 0.7),
    (-12.0, 8.6, 25, 0.38, 3.8, 0.8),
    (-13.5, -4.6, 27, 0.40, 8.0, 0.5),
    (-16, 5.0, 27, 0.42, 3.6, 0.9),
    (-15, 12.5, 24, 0.36, 3.2, 0.9),
    (-19, 9.0, 26, 0.40, 3.0, 0.9),
    (-14, -1.0, 26, 0.38, 6.0, 0.7),
    (-22, 3.0, 28, 0.42, 3.0, 0.8),
    (-23, 14, 26, 0.40, 2.5, 0.9),
    (-18.5, 17, 22, 0.34, 2.5, 0.9),
]
for j, t in enumerate(trees):
    tree(*t, seed=j)
say('trees', len(bpy.data.objects))

# ---------- people
woman = c.Climber(
    'boulderer',
    gender=0.0,
    muscle=0.8,
    weight=0.38,
    race=(('african', 0.7), ('caucasian', 0.3)),
    skin='#8b5a3c',
    shirt='#d7a02b',
    pants='#2f4858',
    shoes='#b8371f',
    hair='#17110d',
    hat='#2c6a6b',
    harness=None,
    sleeve=0.42,
)
rig = Rig(woman)
man = c.Climber(
    'spotter',
    gender=1.0,
    muscle=0.6,
    weight=0.5,
    race=(('asian', 0.7), ('caucasian', 0.3)),
    skin='#c79468',
    shirt='#5b6f3f',
    pants='#6a5a48',
    shoes='#3a3d42',
    sole='#d9d5cb',
    hair='#17120f',
    harness=None,
    sleeve=0.62,
    chalk=False,
)
PAD = 0.12
floor = float(hill(0.0, -0.9))


def pads():
    a = [
        ((-0.05, -0.80, 0), 4, 2, '#24556f', None),
        ((0.30, -2.15, 0), 86, 3, '#a8432b', None),
        ((1.10, -0.90, 0), -8, 4, '#4b5d3a', None),
    ]
    out = []
    for at, z, seed, col, dent in a:
        out += g.put(
            g.pad(1.02, 1.36, 0.115, col, seed=seed, dent=dent),
            (at[0], at[1], float(hill(at[0], at[1])) + 0.022),
            k.turn(z=z),
            sub=0,
        )
    return out


PADS = pads()
Z = 1.98
LH, RH, LF, RF = (-0.32, 2.90), (0.37, 2.56), (-0.48, 1.58), (0.26, 1.34)
NEXT = (0.17, 3.04)  # the next hold for the right hand
A = lambda: dict(
    at=[0.02, F.y(0.0, Z) - 0.36, Z],
    turn=BACK @ k.turn(x=9, z=10),
    spine=[3, -6, 0],
    head=[-16, 0, 14],
    l=dict(**F.edge(*LH), elbow=[-1, -0.7, -0.7], **F.foot(*LF, 14), knee=[-1, -0.9, 0.5]),
    r=dict(**F.edge(*RH), elbow=[1, -0.8, -0.7], **F.foot(*RF, 4), knee=[0.9, -1, 0.2]),
)
B_ = lambda: dict(
    at=[-0.01, F.y(0.0, Z + 0.05) - 0.37, Z + 0.05],
    turn=BACK @ k.turn(x=3, z=2),
    spine=[2, -10, 0],
    head=[-24, 0, 4],
    l=dict(**F.edge(*LH), elbow=[-1, -0.7, -0.7], **F.foot(*LF, 20), knee=[-1, -0.9, 0.4]),
    r=dict(**F.edge(*NEXT), elbow=[1, -0.8, -0.7], **F.foot(*RF, 14), knee=[0.9, -1, 0.1]),
)
PADTOP = floor + 0.022 + 0.115
LAND = np.array([0.02, F.y(0, Z) - 0.50])
AIR = lambda z: dict(
    at=[LAND[0], LAND[1], z],
    turn=BACK @ k.turn(x=-7),
    spine=[6, 0, 0],
    head=[16, 0, 0],
    l=dict(
        hand=[LAND[0] - 0.46, LAND[1] + 0.16, z + 0.52],
        fingers=h.unit([-0.35, 0.5, 0.7]),
        palm=[0.2, 0.7, -0.6],
        curl=[14, 20, 14],
        elbow=[-0.8, -0.4, -1],
        foot=[LAND[0] - 0.17, LAND[1] + 0.10, z - 0.74],
        toes=h.unit([-0.15, 0.9, -0.38]),
        sole=h.unit([0, -0.35, -0.9]),
        knee=[-0.25, 1, 0.1],
    ),
    r=dict(
        hand=[LAND[0] + 0.46, LAND[1] + 0.12, z + 0.48],
        fingers=h.unit([0.35, 0.5, 0.7]),
        palm=[-0.2, 0.7, -0.6],
        curl=[14, 20, 14],
        elbow=[0.8, -0.4, -1],
        foot=[LAND[0] + 0.16, LAND[1] + 0.13, z - 0.72],
        toes=h.unit([0.15, 0.9, -0.36]),
        sole=h.unit([0, -0.33, -0.9]),
        knee=[0.25, 1, 0.1],
    ),
)


def crouch(z, lean):
    """Feet on the pad, knees bent, arms forward for balance."""
    y = LAND[1]
    return dict(
        at=[LAND[0], y - 0.10 - 0.10 * (0.9 - z), z],
        turn=BACK @ k.turn(x=lean),
        spine=[12, 0, 0],
        head=[-6, 0, 0],
        l=dict(
            hand=[LAND[0] - 0.34, y + 0.34, z + 0.30],
            fingers=h.unit([0.0, 0.95, 0.15]),
            palm=[0.35, 0, -0.9],
            curl=[16, 20, 14],
            elbow=[-0.9, -0.3, -0.9],
            foot=[LAND[0] - 0.18, y - 0.02, PADTOP + 0.068],
            toes=h.unit([-0.22, 1, 0]),
            sole=[0, 0, -1],
            knee=[-0.35, 1, 0.1],
        ),
        r=dict(
            hand=[LAND[0] + 0.34, y + 0.32, z + 0.26],
            fingers=h.unit([0.0, 0.95, 0.15]),
            palm=[-0.35, 0, -0.9],
            curl=[16, 20, 14],
            elbow=[0.9, -0.3, -0.9],
            foot=[LAND[0] + 0.17, y + 0.02, PADTOP + 0.068],
            toes=h.unit([0.22, 1, 0]),
            sole=[0, 0, -1],
            knee=[0.35, 1, 0.1],
        ),
    )


def spot(l, r, lean=-4, low=0.0):
    """The spotter: hands at l and r, open, toward the back of the climber."""
    return dict(
        at=[-0.62, -2.45, floor + 0.90 - low],
        turn=k.turn(z=172 - 28, x=lean),
        spine=[10, 0, 0],
        head=[-34 + 26 * low / 0.10, 0, 0],
        l=dict(
            hand=l,
            fingers=h.unit([0.05, 0.45, 0.9]),
            palm=[0.15, 0.9, -0.35],
            curl=[12, 14, 10],
            elbow=[-0.7, -0.5, -1],
            foot=[-0.82, -2.18, floor + 0.09],
            knee=[-0.1, 1, 0],
            toes=[0.30, 1, 0],
            sole=[0, 0, -1],
        ),
        r=dict(
            hand=r,
            fingers=h.unit([-0.05, 0.45, 0.9]),
            palm=[-0.15, 0.9, -0.35],
            curl=[12, 14, 10],
            elbow=[0.7, -0.5, -1],
            foot=[-0.44, -2.78, floor + 0.09],
            knee=[0.6, 1, 0],
            toes=[0.75, 1, 0],
            sole=[0, 0, -1],
        ),
    )


READY = lambda: spot([-0.62, -1.97, floor + 1.54], [-0.27, -2.13, floor + 1.55])
GUIDE = lambda: spot([-0.50, -1.90, floor + 1.18], [-0.16, -2.02, floor + 1.20], -14, 0.08)
# things that lie around
g.put(g.chalkbag('w_red'), (0.95, -2.75, float(hill(0.95, -2.75)) + 0.155), k.turn(z=30), 1.25)


frames = {}
N1, N2 = 7, 13


def set_(climber, spotter):
    woman.pose(climber)
    rig.follow()
    man.pose(spotter)


def loop(t):
    return lambda: set_(between(A(), B_(), ease(t), 0.10, 'rh'), READY())


for i in range(N1):
    frames[f'c{i}'] = loop(i / (N1 - 1))


def fly(i):
    """Down to the pad in 0.6 of the time, into the knees, and half up again."""
    t = (i + 1) / N2
    stand = PADTOP + 0.80  # where the hips are when the feet touch the pad

    def go():
        if t <= 0.60:
            z = Z + (stand - Z) * (t / 0.60) ** 1.8
            p = AIR(z)
            if t < 0.30:
                p = between(A(), p, ease(t / 0.30) * 0.92 + 0.08)
        else:
            u = (t - 0.60) / 0.40
            z = PADTOP + 0.80 - 0.34 * math.sin(min(1, u * 1.15) * math.pi * 0.62)
            p = crouch(z, 16 + 14 * math.sin(min(1, u * 1.2) * math.pi * 0.7))
            if u < 0.15:
                p = between(AIR(stand), p, 0.6)
        set_(p, between(READY(), GUIDE(), ease((t - 0.10) / 0.45)))

    return go


for i in range(N2):
    frames[f'f{i}'] = fly(i)
SUN = (-0.62, -0.95, 0.95)
k.world(sky=(0.50, 0.62, 0.85), strength=0.62, ground=(0.20, 0.16, 0.10))
k.sun(SUN, 5.2, 1.2, (1, 0.86, 0.66))
k.camera(CAM, AIM, 47, focus=8.7, fstop=1.4)
marks = lambda: dict(
    pads=[0.0, -1.25, PADTOP],
    spotter=man.point(man.v[np.argmax(man.v[:, 2])], 'head'),
    hold=F.on(*LH, 0.02),
    foot=F.on(*LF, 0.02),
    hat=woman.point(woman.v[np.argmax(woman.v[:, 2])], 'head'),
    start=A()['at'],
    end=[LAND[0], LAND[1], PADTOP + 0.6],
)
if __name__ == '__main__':
    main(
        'boulder',
        frames,
        lambda: [q[0] for q in woman.items] + [q[0] for q in rig.items],
        SUN,
        F,
        floor,
        lambda: [q[0] for q in man.items],
        marks,
    )
