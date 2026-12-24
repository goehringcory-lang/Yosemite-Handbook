"""Traditional climbing: a climber in a crack, with cams and nuts that they placed on the way up. Half Dome beyond."""

from stage import *

sc = k.start(2000, 1000, 64)
g.mats()
xc = lambda z: 0.035 * np.sin(np.asarray(z) * 0.9 + 0.4) + 0.012 * k.fbm(np.asarray(z) * 1.3, 4.0, 3, 3)
crack = dict(
    x=xc,
    half=lambda z: 0.024 + 0.005 * k.fbm(np.asarray(z) * 1.1, 1.0, 8, 3),
    depth=lambda z: np.full(np.shape(z), 0.30),
    round=0.012,
)


def features(x, z):
    # an open corner on the left, a small roof above it, and a sill under the climber's crack
    wob = 0.10 * k.fbm(z * 0.7, 2.0, 61, 4)
    d = 0.26 * k.smooth(x + 2.35 + wob, 0.02, -0.03) * k.smooth(z + 0.12 * k.fbm(x * 2, 1.0, 62, 3), 1.25, 1.18)
    d = d + 0.10 * k.smooth(x + 1.05 + 0.14 * k.fbm(z * 1.1, 7.0, 63, 4), -0.02, 0.015) * k.smooth(
        z - 0.10 * x, 0.85 + 0.0, 0.80
    )
    return d


W = rock.Wall(
    x=(-5.6, 0.80),
    z=(-3.0, 3.0),
    step=0.016,
    relief=0.20,
    seed=12,
    cracks=[crack],
    edge={'r': 0.10},
    sheets=(9, 0.40, 0.028),
    back=5,
    more=features,
    warmth=0.6,
    streaks=0.7,
)
W.build(rock.granite())
F = Face(W, crack)
say('wall')
man = c.Climber(
    'leader',
    gender=0.0,
    muscle=0.75,
    weight=0.4,
    race=(('caucasian', 0.8), ('asian', 0.2)),
    skin='#c58f6e',
    shirt='#2b6f8f',
    pants='#3c4147',
    shoes='#d39a1f',
    hair='#5a3a22',
    helmet='#e9e6dc',
    tail=True,
    harness='#1f2328',
    trim='#e0632f',
    sleeve=0.62,
)
rig = Rig(man)
rack(man, rig)
rig.add(g.chalkbag('w_gold'), man.chalk_at + [0, 0.04, -0.02], None, 0.85)
# what the climber placed: a cam by the feet, a nut below
z1, z2 = 0.30, -0.98
x1, x2 = float(xc(z1)), float(xc(z2))
Rc = k.turn(x=-24)
at = F.on(x1, z1, -0.042)
parts, e = g.cam('red', 'w_red', 0.054, 0.12)
g.put(parts, at, Rc, bev=0.0006)
e = at + Rc @ e
g.put(g.carabiner('red'), e + [0, -0.004, 0.012], k.turn(z=70))
clip1 = e + [0, -0.010, -0.074]
g.put(g.nut(0.040, 'blue', 0.16), F.on(x2, z2, -0.016), k.turn(x=-12), bev=0.0006)
e = F.on(x2, z2, -0.016) + k.turn(x=-12) @ np.array([0, 0, -0.155])
g.put(g.quickdraw('alu', 'blue', 'w_blue', 0.12), e + [0, -0.004, 0.0], k.turn(z=95))
clip2 = e + [0, -0.012, g.rope_at(0.12)]
rope = Rope(color=(0.85, 0.28, 0.06), second=(0.95, 0.85, 0.6))
Z = 0.76
A = lambda: dict(
    at=[0.03, F.y(0.0, Z) - 0.40, Z],
    turn=BACK @ k.turn(x=-8, z=6),
    spine=[4, -3, 0],
    head=[-22, 0, 8],
    l=dict(**F.jam(1.14, 1), elbow=[-1, -0.7, -0.9], **F.foot(-0.33, 0.30, 10), knee=[-0.9, -1, 0.5]),
    r=dict(**F.jam(1.38, -1), elbow=[1, -0.9, -0.6], **F.toe(0.04, 1), knee=[0.9, -1, 0.2]),
)
B_ = lambda: dict(
    at=[0.02, F.y(0.0, Z + 0.09) - 0.35, Z + 0.09],
    turn=BACK @ k.turn(x=-3, z=3),
    spine=[2, -5, 0],
    head=[-30, 0, 4],
    l=dict(**F.jam(1.14, 1), elbow=[-1, -0.7, -0.9], **F.foot(-0.33, 0.30, 16), knee=[-0.9, -1, 0.4]),
    r=dict(**F.jam(1.60, -1), elbow=[1, -0.9, -0.6], **F.toe(0.04, 1), knee=[0.8, -1, 0.1]),
)
END = clip2 + [0.03, -0.04, -2.6]
frames = {}


def set_(spec, tight=None):
    man.pose(spec)
    rig.follow()
    tie = man.point(man.tie)
    if tight is None:
        P = leader_rope(tie, [clip1, clip2], END, slack=0.35)
    else:
        P = np.concatenate([slack_rope(tie, clip1, tight), leader_rope(clip1, [clip1, clip2], END)])
    rope.lay(P)


def loop(t):
    return lambda: set_(between(A(), B_(), ease(t), 0.10, 'rh'))


N1, N2 = 7, 13
for i in range(N1):
    frames[f'c{i}'] = loop(i / (N1 - 1))
L0 = float(np.linalg.norm(np.array([0.03, F.y(0, Z) - 0.55, Z + 0.05]) - clip1)) * 1.02
rest = clip1[2] - L0 - 0.12
fall = drop(Z, rest - 0.10, rest, N2)


def fly(i):
    def go():
        t, z = fall[i]
        air = falling(F, 0.02, z)
        end = hanging(F, 0.02, z, clip1)
        if t < 0.30:
            p = between(A(), falling(F, 0.02, z), ease(t / 0.30) * 0.92 + 0.08, 0, '')
        elif t < 0.52:
            p = air
        else:
            p = between(air, end, ease((t - 0.52) / 0.26))
        set_(p, L0 if t < 0.60 else 0.01)

    return go


for i in range(N2):
    frames[f'f{i}'] = fly(i)
SUN = (0.56, -0.62, 0.56)
k.world(sky=(0.42, 0.58, 0.88), strength=0.80, ground=(0.24, 0.23, 0.19))
k.sun(SUN, 5.0, 0.7, (1, 0.90, 0.76))
k.camera((-7.9, -4.15, 0.95), (0.05, -0.27, 0.32), 46)
marks = lambda: dict(
    cam=F.on(x1, z1, 0.02),
    nut=F.on(x2, z2, 0.01),
    crack=F.on(float(xc(2.05)), 2.05),
    hand=F.on(float(xc(1.38)), 1.38),
    rack=man.point(man.racks['front_l'][4]),
    rope=(clip1 + clip2) / 2,
    start=A()['at'],
    end=[0.02, A()['at'][1], rest],
)
if __name__ == '__main__':
    main('trad', frames, lambda: [q[0] for q in man.items] + [q[0] for q in rig.items] + [rope.o], SUN, F, marks=marks)
