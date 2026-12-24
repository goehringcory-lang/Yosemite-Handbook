"""Sport climbing: a line of bolts with quickdraws, El Capitan in the distance."""

from stage import *

sc = k.start(2000, 1000, 64)
g.mats()
B = [(0.10, -1.24), (0.15, 0.34), (0.04, 1.92)]  # the bolts
# the holds: left hand, right hand, left foot, right foot, the next one for the right hand, and others
HOLDS = [
    (-0.24, 1.55),
    (0.32, 1.20),
    (-0.34, 0.24),
    (0.27, 0.03),
    (0.20, 1.76),
    (0.46, 2.02),
    (-0.32, 0.82),
    (0.36, 0.62),
    (-0.18, -0.42),
    (0.36, -0.82),
    (-0.24, -1.16),
    (-0.12, 2.25),
]


def features(x, z):
    d = 0
    for i, (a, b) in enumerate(HOLDS):  # small edges for hands and feet
        w = 0.075 + 0.02 * math.sin(i * 2.1)
        e = np.hypot((x - a) / w, (z - b) / 0.030)
        d = d + 0.030 * k.smooth(e, 1.25, 0.55) * k.smooth(z - b, 0.035, 0.012)
    wob = 0.10 * k.fbm(z * 0.6, 2.0, 51, 4)
    d = d + 0.20 * k.smooth(x + 1.75 + wob, 0.03, -0.03)  # a blunt corner on the left
    d = d + 0.10 * k.smooth(z - 0.24 * x + 0.05 * k.fbm(x * 1.7, 6.0, 52, 4), 1.98, 2.05)
    return d


W = rock.Wall(
    x=(-5.6, 0.85),
    z=(-3.0, 3.0),
    step=0.015,
    relief=0.13,
    seed=44,
    edge={'r': 0.12},
    sheets=(7, 0.42, 0.022),
    back=5,
    tilt=-5,
    more=features,
    warmth=0.85,
    streaks=0.9,
    lichen=0.3,
    chalk=[(a, b + 0.02, 0.085) for a, b in HOLDS],
)
W.build(rock.granite(cracks=0.6))
F = Face(W)
say('wall')
draws, clips = [], []
for i, (x, z) in enumerate(B):
    n = W.normal(x, z, 0.05)
    at = F.on(x, z)
    R = k.turn(z=math.degrees(math.atan2(n[0], -n[1])))
    g.put(g.bolt(), at, R, 1.15, bev=0.0004)
    e = at + R @ (np.array([0, -0.024, -0.034]) * 1.15)
    col = ('red', 'red', 'red')[i]
    g.put(g.quickdraw('alu', col, 'w_' + col, 0.13), e, R @ k.turn(z=82))
    clips.append(e + [0, -0.006, g.rope_at(0.13)])
man = c.Climber(
    'leader',
    gender=0.0,
    muscle=0.8,
    weight=0.36,
    race=(('asian', 0.7), ('caucasian', 0.3)),
    skin='#c98f68',
    shirt='#c23b3f',
    pants='#38465e',
    shoes='#23758c',
    sole='#17181a',
    hair='#120d0b',
    helmet='#f0efe9',
    tail=True,
    harness='#22262b',
    trim='#38a3a5',
    sleeve=0.20,
)
rig = Rig(man)
r = np.random.default_rng(4)
for s in 'lr':
    sg = 1 if s == 'l' else -1
    for j, t in enumerate(np.linspace(0.15, 0.85, 4)):
        m = man.racks[('front_' if j < 2 else 'back_') + s]
        p = m[int((0.25 if j % 2 == 0 else 0.75) * (len(m) - 1))]
        rig.add(
            g.quickdraw('alu', 'red', 'w_red', 0.12),
            p + [sg * 0.012, 0, 0.004],
            k.turn(z=r.uniform(60, 120), x=r.uniform(-6, 6)),
            0.92,
        )
rig.add(g.chalkbag('w_teal'), man.chalk_at + [0, 0.04, -0.02], None, 0.85)
rope = Rope(color=(0.10, 0.46, 0.42), second=(0.90, 0.88, 0.70))
Z = 0.76
A = lambda: dict(
    at=[0.04, F.y(0.04, Z) - 0.36, Z],
    turn=BACK @ k.turn(x=2, z=-6),
    spine=[4, 6, 0],
    head=[-24, 0, 6],
    l=dict(**F.edge(*HOLDS[0]), elbow=[-1, -0.6, -0.9], **F.foot(*HOLDS[2], 6), knee=[-1, -0.8, 0.4]),
    r=dict(**F.edge(*HOLDS[1]), elbow=[1, -0.9, -0.5], **F.foot(*HOLDS[3], -4), knee=[0.7, -1, 0.1]),
)
B_ = lambda: dict(
    at=[0.02, F.y(0.0, Z + 0.10) - 0.31, Z + 0.10],
    turn=BACK @ k.turn(x=5, z=4),
    spine=[2, -4, 0],
    head=[-30, 0, -2],
    l=dict(**F.edge(*HOLDS[0]), elbow=[-1, -0.6, -0.9], **F.foot(*HOLDS[2], 14), knee=[-1, -0.8, 0.3]),
    r=dict(**F.edge(*HOLDS[4]), elbow=[1, -0.8, -0.5], **F.foot(*HOLDS[3], 12), knee=[0.7, -1, 0.0]),
)
END = clips[0] + [0.02, -0.12, -2.4]
frames = {}


def set_(spec, tight=None):
    man.pose(spec)
    rig.follow()
    tie = man.point(man.tie)
    if tight is None:
        P = leader_rope(tie, [clips[1], clips[0]], END, slack=0.35)
    else:
        P = np.concatenate([slack_rope(tie, clips[1], tight), leader_rope(clips[1], [clips[1], clips[0]], END)])
    rope.lay(P)


def loop(t):
    return lambda: set_(between(A(), B_(), ease(t), 0.09, 'rh'))


N1, N2 = 7, 13
for i in range(N1):
    frames[f'c{i}'] = loop(i / (N1 - 1))
L0 = float(np.linalg.norm(np.array([0.04, F.y(0, Z) - 0.51, Z + 0.05]) - clips[1])) * 1.02
rest = clips[1][2] - L0 - 0.12
fall = drop(Z, rest - 0.12, rest, N2)


def fly(i):
    def go():
        t, z = fall[i]
        air = falling(F, 0.03, z, off=0.66, lean=-6)
        end = hanging(F, 0.06, z, clips[1], off=0.54)
        if t < 0.30:
            p = between(A(), air, ease(t / 0.30) * 0.92 + 0.08)
        elif t < 0.52:
            p = air
        else:
            p = between(air, end, ease((t - 0.52) / 0.26))
        set_(p, L0 if t < 0.60 else 0.01)

    return go


for i in range(N2):
    frames[f'f{i}'] = fly(i)
SUN = (-0.73, -0.52, 0.47)
k.world(sky=(0.42, 0.58, 0.88), strength=0.80, ground=(0.20, 0.22, 0.17))
k.sun(SUN, 4.8, 0.7, (1, 0.87, 0.70))
k.camera((-7.9, -4.15, -0.40), (0.05, -0.27, 0.27), 46)
marks = lambda: dict(
    bolt=F.on(*B[1], 0.02),
    draw=clips[1] + [0, 0, 0.09],
    next=F.on(*B[2], 0.02),
    chalk=man.point(man.chalk_at),
    hand=F.on(*HOLDS[0], 0.02),
    rope=(clips[0] + clips[1]) / 2,
    start=A()['at'],
    end=[0.06, A()['at'][1], rest],
)
if __name__ == '__main__':
    main('sport', frames, lambda: [q[0] for q in man.items] + [q[0] for q in rig.items] + [rope.o], SUN, F, marks=marks)
