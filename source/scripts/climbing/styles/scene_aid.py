"""Aid climbing: a climber stands in webbing ladders, high above the Merced River."""

from stage import *

sc = k.start(2000, 1000, 64)
g.mats()
xc = lambda z: (
    0.030 * np.sin(np.asarray(z) * 0.8 + 1.0) + 0.010 * k.fbm(np.asarray(z) * 1.5, 2.0, 5, 3) - 0.02 * np.asarray(z)
)
crack = dict(
    x=xc,
    half=lambda z: 0.0065 + 0.0025 * k.fbm(np.asarray(z) * 1.6, 1.0, 9, 3),
    depth=lambda z: np.full(np.shape(z), 0.10),
    round=0.006,
)


def features(x, z):
    d = (
        0.16 * k.smooth(z + 0.06 * k.fbm(x * 1.4, 2.0, 71, 4) - 0.10 * x, 1.72, 1.80) * k.smooth(x, 3.6, 2.2)
    )  # a roof ahead
    d = d + 0.22 * k.smooth(x - 1.75 + 0.12 * k.fbm(z * 0.8, 3.0, 72, 4), 0.0, 0.05)
    return d


W = rock.Wall(
    x=(-0.75, 5.2),
    z=(-3.6, 3.2),
    step=0.016,
    relief=0.16,
    seed=21,
    cracks=[crack],
    edge={'l': 0.10},
    sheets=(12, 0.38, 0.032),
    back=5,
    tilt=-4,
    more=features,
    warmth=0.75,
    streaks=0.8,
)
W.build(rock.granite())
F = Face(W, crack)
say('wall')
man = c.Climber(
    'leader',
    gender=1.0,
    muscle=0.72,
    weight=0.42,
    skin='#b9835f',
    shirt='#c0502a',
    pants='#51585c',
    shoes='#6b5a45',
    sole='#1b1b1c',
    hair='#2b2019',
    helmet='#2f73b5',
    harness='#24282d',
    trim='#e8b13a',
    sleeve=0.62,
    chalk=False,
)
top, low = 1.30, 0.50
# the piece that holds, and the one before it
parts, e = g.cam('green', 'w_green', 0.030, 0.12)
Rc = k.turn(x=-16)
at = np.array([float(xc(top)), F.y(float(xc(top)), top) + 0.012, top])
hold = at + Rc @ e
PIECE = [(o, np.asarray(q[0]) @ Rc.T + at - hold) for o, q in zip(g.put(parts, at, Rc, bev=0.0004), parts)]
g.put(g.nut(0.020, 'gold', 0.15), [float(xc(low)), F.y(float(xc(low)), low) + 0.006, low], k.turn(x=-8), bev=0.0004)
e2 = np.array([float(xc(low)), F.y(float(xc(low)), low) - 0.016, low - 0.145])
g.put(g.carabiner('orange'), e2, k.turn(z=80))
clip = e2 + [0, -0.010, -0.084]
z3 = -1.10
g.put(g.piton(0.08), [float(xc(z3)), F.y(float(xc(z3)), z3) + 0.004, z3], None, bev=0.0004)
e3 = np.array([float(xc(z3)), F.y(float(xc(z3)), z3) - 0.016, z3 - 0.012])
g.put(g.quickdraw('alu', 'blue', 'w_blue', 0.12), e3, k.turn(z=100))
clip3 = e3 + [0, -0.012, g.rope_at(0.12)]
# two ladders on the piece
q_ = g.carabiner('alu')
PIECE += [
    (o, np.asarray(q[0]) @ k.turn(z=75).T + [0, -0.002, 0.012])
    for o, q in zip(g.put(q_, hold + [0, -0.002, 0.012], k.turn(z=75)), q_)
]
lad = hold + [0, -0.006, -0.082]
A, a_at = g.ladder(5, 'w_blue', 0.30, weight=(2, -0.10))
B, b_at = g.ladder(5, 'w_purple', 0.30, weight=(2, -0.15), sway=0.02)
ta, tb = np.array([-0.085, -0.02, 0.0]), np.array([0.095, -0.03, 0.0])


def fan(parts, places, to):
    """Spread a ladder to one side: the step that holds the foot goes to `to`."""
    z = places[2][2]
    f = lambda v: np.asarray(v) + np.outer(np.clip(np.asarray(v)[:, 2] / z, 0, 1.02), to)
    return [(f(q[0]), *q[1:]) for q in parts], [f(p[None])[0] for p in places]


A, a_at = fan(A, a_at, ta)
B, b_at = fan(B, b_at, tb)
LAD = [(o, np.asarray(q[0])) for o, q in zip(g.put(A, lad) + g.put(B, lad), A + B)]
fa, fb = lad + a_at[2], lad + b_at[2]


def step(p, sg):
    """A foot in a step of the ladder, toes to the wall."""
    t = h.unit([0.10 * sg, 1, 0.05])
    return dict(foot=p + [0, 0, 0.078] - t * 0.10, toes=t, sole=[0, 0, -1])


Z = 0.88
Z1 = 1.64  # where the next piece goes


def pose_(reach):
    """reach: 0 with the next cam at the hip, 1 with the cam in the crack overhead."""
    y = F.y(0, Z - 0.05) - 0.46
    up = np.array([float(xc(Z1)) + 0.01, F.y(float(xc(Z1)), Z1) - 0.085, Z1 - 0.10])
    hip = np.array([0.34, y - 0.02, Z + 0.10])
    t = reach
    at_ = hip * (1 - t) + up * t + np.array([0.10, -0.22, 0]) * math.sin(math.pi * t)
    return dict(
        at=[0.0, y, Z + 0.03 * t],
        turn=BACK @ k.turn(x=-4, z=-4 - 6 * (1 - t)),
        spine=[3 + 5 * (1 - t), 4 - 3 * (1 - t), 0],
        head=[-24 * t + 14 * (1 - t), 0, -10 * t - 16 * (1 - t)],
        l=dict(
            hand=hold + [-0.03, -0.055, -0.11],
            fingers=h.unit([0.25, 0.5, 0.85]),
            palm=[0.45, 0.9, 0],
            curl=[45, 60, 40],
            elbow=[-1, -0.6, -0.8],
            **step(fa, -1),
            knee=[-0.5, -1, 0.1],
        ),
        r=dict(
            hand=at_,
            fingers=h.unit(np.array([-0.05, 0.35, 0.95]) * t + np.array([-0.15, 0.45, -0.75]) * (1 - t)),
            palm=h.unit(np.array([-0.6, 0.8, 0.1]) * t + np.array([-0.85, 0.2, 0.1]) * (1 - t)),
            curl=[34, 48, 30],
            elbow=[1, -0.9, -0.5],
            **step(fb, 1),
            knee=[0.5, -1, 0.1],
        ),
    )


rig = Rig(man)
rack(man, rig, True)
rope = Rope(color=(0.10, 0.30, 0.62), second=(0.85, 0.80, 0.35))
# the haul bag on its own rope, below and beside the climber
bag = np.array([1.36, F.y(1.36, -0.7) - 0.30, -0.28])
g.put(g.haulbag('w_red', 0.80, 0.185), bag, k.turn(z=25))
g.rock_rope(
    g.resample(np.array([bag + [0, 0, 0.31], bag + [-0.05, 0.10, 3.4]]), 0.02),
    (0.7, 0.7, 0.66),
    (0.15, 0.4, 0.25),
    0.0042,
    'haul',
)


# the next piece, in the right hand
parts, e = g.cam('gold', 'w_gold', 0.034, 0.11)
man.pose(pose_(1.0))
Rh, th = man.M['hand_r']
want = np.array([float(xc(Z1)), F.y(float(xc(Z1)), Z1) + 0.010, Z1])  # the lobes in the crack
Rw = k.turn(x=-30)
NEXT = [(o, np.asarray(q[0]) @ Rw.T + want) for o, q in zip(g.put(parts, want, Rw, bev=0.0004), parts)]
NEXT = [(o, (v - th) @ Rh) for o, v in NEXT]  # as the hand sees it
clip_r = (0.85, 0.72, 0.15), (0.1, 0.1, 0.1)
leash = Rope('leash', color=clip_r[0], second=clip_r[1])
END = clip3 + [0.02, -0.02, -2.6]
frames = {}


def set_(spec, tight=None, off=0.0, away=(0, 0, 0)):
    """off: 0 while the piece holds, 1 when it hangs from the climber."""
    man.pose(spec)
    rig.follow()
    tie = man.point(man.tie)
    if tight is None:
        P = leader_rope(tie, [clip, clip3], END, slack=0.5)
    else:
        P = np.concatenate(
            [slack_rope(tie, clip, tight, out=(0.35, -0.7, -0.6)), leader_rope(clip, [clip, clip3], END)]
        )
    rope.lay(P)
    R, t = man.M['hand_r']
    for o, v in NEXT:
        k.move(o, v @ R.T + t)
        o.hide_render = off > 0
    at_ = hold + np.asarray(away, float)
    turn = k.turn(x=-20 * off, y=14 * off)
    for o, v in PIECE:
        k.move(o, v @ turn.T + at_)
    turn = k.turn(x=-5 * off, y=5 * off)
    for o, v in LAD:
        k.move(o, v @ turn.T + at_ + [0, -0.006, -0.082])
    leash.lay(g.resample(g.hang(tie, at_ + [0.0, -0.01, -0.05], 0.10 * (1 - off)), 0.01), 0.0045)


def loop(t):
    return lambda: set_(pose_(1 - ease(t)))


N1, N2 = 7, 13
for i in range(N1):
    frames[f'c{i}'] = loop(i / (N1 - 1))
set_(pose_(1.0))
tie0 = man.point(man.tie)
L0 = float(np.linalg.norm(tie0 - clip)) * 1.03
rest = clip[2] - L0 - 0.12
fall = drop(Z, rest - 0.12, rest, N2)


def fly(i):
    def go():
        t, z = fall[i]
        air = falling(F, 0.05, z, off=0.70, lean=-12)
        end = hanging(F, 0.02, z, clip, off=0.52)
        if t < 0.30:
            p = between(pose_(1.0), air, ease(t / 0.30) * 0.90 + 0.10)
        elif t < 0.52:
            p = air
        else:
            p = between(air, end, ease((t - 0.52) / 0.26))
        # the piece swings out, past the climber, and hangs from the harness on its leash
        u = ease(t / 0.75)
        a = math.radians(105 * u)
        d0 = hold - tie0
        L = np.linalg.norm(d0) * (1 - u) + 0.46 * u
        q = h.unit(d0) * math.cos(a) + h.unit([0.45, -0.75, -0.9]) * math.sin(min(a, math.pi / 2))
        q = h.unit(q * (1 - u) + np.array([0.18, -0.12, -1.0]) * u) * L
        man.pose(p)
        tie = man.point(man.tie)
        set_(p, L0 if t < 0.60 else 0.01, 1.0 if t > 0.12 else 0.5, tie + q - hold)

    return go


for i in range(N2):
    frames[f'f{i}'] = fly(i)
SUN = (0.39, -0.84, 0.42)
k.world(sky=(0.42, 0.58, 0.88), strength=0.75, ground=(0.22, 0.24, 0.20))
k.sun(SUN, 5.0, 0.7, (1, 0.84, 0.66))
k.camera((7.7, -4.0, 2.85), (-0.05, -0.30, 0.22), 46)
marks = lambda: dict(
    piece=at,
    ladder=(fa + fb) / 2 + [0, 0, 0.45],
    step=(fa + fb) / 2,
    below=clip,
    next=want,
    bag=bag + [0, -0.1, -0.35],
    rack=man.point(man.racks['front_r'][4]),
    start=pose_(1.0)['at'],
    end=[0.02, pose_(1.0)['at'][1], rest],
)
if __name__ == '__main__':
    main(
        'aid',
        frames,
        lambda: (
            [q[0] for q in man.items]
            + [q[0] for q in rig.items]
            + [q[0] for q in PIECE + LAD + NEXT]
            + [rope.o, leash.o]
        ),
        SUN,
        F,
        marks=marks,
    )
