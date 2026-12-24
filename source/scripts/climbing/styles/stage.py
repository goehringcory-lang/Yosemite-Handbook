"""What the four scenes share: hands and feet on the rock, the rope, gear on the harness, the plate and the frames."""

import json
import math
import sys
import time
from pathlib import Path

import numpy as np

import climber as c
import gear as g
import human as h
import kit3d as k
import rock  # noqa: F401  the scenes take it from here

T0 = time.time()
say = lambda *a: print(*a, round(time.time() - T0, 1), 's', flush=True)
BACK = k.turn(z=180)  # a climber who faces the wall


def lerp(a, b, t):
    """Between two poses: everything that is a number or a list of numbers."""
    if isinstance(a, dict):
        return {q: lerp(a[q], b.get(q, a[q]), t) for q in a}
    A, B = np.asarray(a, float), np.asarray(b, float)
    if A.shape == (3, 3):
        import scipy.spatial.transform as st

        r = st.Rotation.from_matrix(np.stack([A, B]))
        return st.Slerp([0, 1], r)([t]).as_matrix()[0]
    return A * (1 - t) + B * t


def ease(t):
    t = min(1, max(0, t))
    return t * t * (3 - 2 * t)


class Face:
    """Holds on a wall: places are given as x and z, the rock knows its own depth."""

    def __init__(self, W, crack=None):
        self.W, self.crack = W, crack

    def y(self, x, z):
        return float(self.W.y(x, z))

    def on(self, x, z, off=0.0):
        return np.array([x, self.y(x, z) - off, z])

    def edge(self, x, z, lean=0.0):
        return c.edge_hold(self.on(x, z, 0.012), lean=lean)

    def foot(self, x, z, heel=8, toes=None):
        return c.foot_hold(self.on(x, z, 0.004), heel=heel, toes=toes)

    def jam(self, z, side, up=0.60):
        x = float(self.crack['x'](z))
        f = h.unit([0, 1 - up * 0.35, up])
        return dict(
            hand=self.on(x, z, 0.045) - f * 0.02, fingers=f, palm=[side, 0, 0], curl=[8, 15, 12], thumb=[5, 10, 10]
        )

    def toe(self, z, side):
        x = float(self.crack['x'](z))
        t = h.unit([side * 0.12, 1, 0.10])
        s = np.array([side * 0.55, 0, -0.85])
        s = h.unit(s - t * (s @ t))
        return dict(foot=self.on(x, z, -0.045) - t * 0.185 - s * 0.05, toes=t, sole=s)


class Rig:
    """Things that hang from a climber: they move with the hips and point down."""

    def __init__(self, man):
        self.man, self.items = man, []

    def add(self, parts, at, R=None, scale=1.0, bone='pelvis', stiff=False, **more):
        R = np.eye(3) if R is None else R
        for o, q in zip(g.put(parts, (0, 0, 0), None, 1.0, **more), parts):
            self.items.append((o, np.asarray(q[0]) * scale, np.asarray(at, float), R, bone, stiff))
        return self

    def follow(self, swing=(0, 0)):
        down = k.turn(x=swing[0], y=swing[1])
        for o, v, at, R, bone, stiff in self.items:
            M = self.man.M[bone][0]
            if stiff:
                Q = M @ R
            else:  # only the direction to the front is kept
                f = M @ np.array([0, -1.0, 0])
                a = math.degrees(math.atan2(f[0], -f[1]))
                Q = down @ k.turn(z=a) @ R
            k.move(o, v @ Q.T + self.man.point(at, bone))


def rack(man, rig, full=False):
    """Cams, nuts, and quickdraws on the gear loops."""
    r = np.random.default_rng(4)
    cols = ['red', 'gold', 'blue', 'green', 'purple', 'grey']
    for s in 'lr':
        sg = 1 if s == 'l' else -1
        for j, t in enumerate(np.linspace(0.12, 0.88, 5 if full else 3)):
            m = man.racks['front_' + s]
            p = m[int(t * (len(m) - 1))]
            col = cols[(j + (0 if s == 'l' else 3)) % 6]
            parts, e = g.cam(col, 'w_' + (col if col != 'grey' else 'white'), 0.040 + 0.009 * j, 0.11)
            # upside down: a carabiner holds the sling, the lobes hang
            flip = [
                (np.asarray(q[0]) * [1, 1, -1] + [0, 0, float(e[2]) - 0.085], [f[::-1] for f in q[1]], *q[2:])
                for q in parts
            ]
            flip += g.carabiner(col if col != 'grey' else 'alu', 0.090, 0.05)
            rig.add(flip, p + [sg * 0.012, 0, 0.004], k.turn(z=r.uniform(50, 130), x=r.uniform(-7, 7)), 0.92)
        for j, t in enumerate(np.linspace(0.15, 0.85, 4 if full else 3)):
            m = man.racks['back_' + s]
            p = m[int(t * (len(m) - 1))]
            if s == 'l' or not full:
                rig.add(
                    g.quickdraw('alu', 'blue' if j % 2 else 'red', 'w_blue' if j % 2 else 'w_red', 0.12),
                    p + [sg * 0.012, 0, 0.004],
                    k.turn(z=r.uniform(60, 120), x=r.uniform(-6, 6)),
                    0.92,
                )
            else:
                n = []
                for i in range(6):
                    n += g.move(
                        g.nut(0.018 + 0.004 * i, ['gold', 'red', 'blue', 'green'][i % 4], 0.14),
                        (0.004 * (i - 3), 0, -0.232),
                        k.turn(x=180, y=(i - 2.5) * 9),
                    )
                rig.add(n + g.carabiner('alu', 0.09, 0.05), p + [sg * 0.012, 0, 0.004], k.turn(z=80), 0.92)


def leader_rope(tie, clips, end, out=(0, -1, 0), slack=0.0, first=None):
    """From the harness through every clip and down out of the picture."""
    out = np.asarray(out, float)
    P = []
    a = np.asarray(tie, float)
    b = np.asarray(clips[0], float)
    d = b - a
    L = np.linalg.norm(d)
    if first is not None:
        P += [k.spline(first, 12)]
    elif L > 0.05:
        n = 26
        t = np.linspace(0, 1, n)[:, None]
        s = a + d * t
        hang = np.sin(t * math.pi) * (0.10 * min(1, L) * (slack + 0.15))
        s = s + out * hang + np.array([0, 0, -1.0]) * hang * slack * 2.2
        P.append(s)
    for p, q in zip(clips, list(clips[1:]) + [end]):
        p, q = np.asarray(p, float), np.asarray(q, float)
        t = np.linspace(0, 1, 26)[:, None]
        w = np.sin(t * math.pi) * 0.020
        P.append(p + (q - p) * t + out * w + np.array([1.0, 0, 0]) * np.sin(t * 5.2) * 0.012 * np.sin(t * math.pi))
    P = np.concatenate(P)
    keep = np.r_[True, np.linalg.norm(np.diff(P, axis=0), axis=1) > 1e-4]
    P = P[keep]
    # soften the corners at the clips
    P = g.resample(P, 0.012)
    for _ in range(3):
        P[1:-1] = P[1:-1] * 0.5 + (P[:-2] + P[2:]) * 0.25
    return P


class Rope:
    """A rope that is drawn anew for every frame."""

    def __init__(self, name='rope', **color):
        self.name, self.color, self.o = name, color, None

    def lay(self, P, r=0.0049):
        import bpy

        if self.o:
            m = self.o.data
            bpy.data.objects.remove(self.o)
            bpy.data.meshes.remove(m)
        self.o = g.rock_rope(P, r=r, name=self.name, **self.color)
        return self.o


def planted(F, x, z, turn=0.0):
    """A foot flat against the wall, toes up: how a climber meets the rock after a fall."""
    t = h.unit([turn, 0.30, 0.95])
    s_ = np.array([0, 1.0, 0])
    s_ = h.unit(s_ - t * (s_ @ t))
    return dict(foot=F.on(x, z, 0.0) - s_ * 0.082 - t * 0.055, toes=t, sole=s_)


def grip(at, along, palm):
    """A hand that holds a rope or a strap which runs in the direction `along`."""
    along = h.unit(along)
    palm = np.asarray(palm, float)
    palm = h.unit(palm - along * (palm @ along))
    f = np.cross(palm, along)
    return dict(
        hand=np.asarray(at, float) - f * 0.075 - palm * 0.030,
        fingers=f,
        palm=palm,
        curl=[62, 78, 50],
        thumb=[25, 30, 25],
    )


def falling(F, x, z, off=0.62, lean=-10, spread=1.0):
    """In the air: arms out in front, knees a little bent, feet toward the rock."""
    y = F.y(x, z) - off
    return dict(
        at=[x, y, z],
        turn=BACK @ k.turn(x=lean),
        spine=[4, 0, 0],
        head=[6, 0, 0],
        l=dict(
            hand=[x - 0.36 * spread, y + 0.30, z + 0.66],
            fingers=h.unit([-0.25, 0.35, 0.9]),
            palm=[0.2, 0.95, -0.2],
            curl=[14, 20, 14],
            elbow=[-0.8, -0.3, -1],
            foot=[x - 0.19, y + 0.22, z - 0.66],
            toes=h.unit([-0.1, 0.92, -0.25]),
            sole=h.unit([0, -0.25, -0.95]),
            knee=[-0.35, 1, 0.2],
        ),
        r=dict(
            hand=[x + 0.36 * spread, y + 0.26, z + 0.60],
            fingers=h.unit([0.30, 0.40, 0.85]),
            palm=[-0.2, 0.95, -0.2],
            curl=[14, 20, 14],
            elbow=[0.8, -0.3, -1],
            foot=[x + 0.17, y + 0.30, z - 0.58],
            toes=h.unit([0.1, 0.92, -0.20]),
            sole=h.unit([0, -0.2, -0.95]),
            knee=[0.35, 1, 0.3],
        ),
    )


def hanging(F, x, z, clip, off=0.50, lean=-26, tie=0.10):
    """Held by the rope: sitting in the harness, feet on the rock, one hand on the rope."""
    y = F.y(x, z) - off
    a = np.array([x, y - 0.02, z + tie])
    d = h.unit(np.asarray(clip, float) - a)
    return dict(
        at=[x, y, z],
        turn=BACK @ k.turn(x=lean),
        spine=[14, 0, 0],
        head=[8, 0, 0],
        l=dict(
            **grip(a + d * 0.40, d, [0.9, 0.2, 0]),
            elbow=[-0.9, -0.2, -1],
            **planted(F, x - 0.19, z - 0.16, -0.06),
            knee=[-0.45, -0.2, 1],
        ),
        r=dict(
            **grip(a + d * 0.24, d, [-0.9, 0.2, 0]),
            elbow=[0.9, -0.3, -1],
            **planted(F, x + 0.17, z - 0.33, 0.06),
            knee=[0.45, -0.2, 1],
        ),
    )


def fix(spec):
    """A pose in between keeps its directions at length one."""
    for s_ in 'lr':
        for q in ('fingers', 'palm', 'toes', 'sole', 'elbow', 'knee'):
            spec[s_][q] = h.unit(spec[s_][q])
    for q, d in (('curl', [25, 35, 25]), ('thumb', [10, 20, 20])):
        for s_ in 'lr':
            spec[s_].setdefault(q, d)
    return spec


def between(a, b, t, arc=0.0, who=''):
    """From pose a to pose b. A hand or foot named in `who` (lh, rh, lf, rf) leaves the rock in an arc on its way."""
    a, b = fix(a), fix(b)
    s_ = fix(lerp(a, b, t))
    for q in who.split():
        m = 'hand' if q[1] == 'h' else 'foot'
        s_[q[0]][m] = np.asarray(s_[q[0]][m]) + np.array([0, -arc * math.sin(math.pi * t), 0])
    return s_


def drop(z0, low, rest, n=11, catch=0.60):
    """Heights of the hips in the frames of a fall: faster and faster, held, a little lower, and back up."""
    out = []
    for i in range(1, n + 1):
        t = i / n
        if t <= catch:
            out.append((t, z0 + (low + (rest - low) * 0.9 - z0) * (t / catch) ** 1.9))
        else:
            u = (t - catch) / (1 - catch)
            out.append(
                (
                    t,
                    rest + (low - rest) * math.sin(min(1, u * 1.25) * math.pi) ** 1.0 * (1 - 0.15 * u)
                    if u < 0.8
                    else rest,
                )
            )
    return out


def slack_rope(a, b, L, out=(0, -0.75, -0.65), n=30):
    """The rope between the climber and the last piece while it still hangs loose. L: how long it is."""
    a, b = np.asarray(a, float), np.asarray(b, float)
    d = np.linalg.norm(b - a)
    t = np.linspace(0, 1, n)[:, None]
    if d >= L * 0.995:
        return a + (b - a) * t
    s_ = math.sqrt(3 / 8 * (L - d) * max(d, 0.25))
    return a + (b - a) * t + np.asarray(out, float) * s_ * np.sin(math.pi * t) * 1.12


def show(o, yes=True):
    for q in o if isinstance(o, (list, tuple)) else [o]:
        q.hide_render = not yes


def points(objects):
    P = []
    for o in objects:
        n = len(o.data.vertices)
        v = np.empty(n * 3, 'f4')
        o.data.vertices.foreach_get('co', v)
        P.append(v.reshape(-1, 3)[:: max(1, n // 400)])
    return np.concatenate(P)


def flat(P):
    """Places in the picture, 0 to 1 from the left and from the top."""
    import bpy

    sc_ = bpy.context.scene
    c_ = sc_.camera
    M = np.array(c_.matrix_world.inverted())
    q = P @ M[:3, :3].T + M[:3, 3]
    f = c_.data.lens / c_.data.sensor_width
    r_ = sc_.render.resolution_x / sc_.render.resolution_y
    return np.stack([0.5 + f * q[:, 0] / -q[:, 2], 0.5 - f * r_ * q[:, 1] / -q[:, 2]], 1)


def area(objects, light, F=None, ground=None, more=0.012):
    """The part of the picture that the climber, the rope, and their shadows can change."""
    P = points(objects)
    s_ = h.unit(light)
    all_ = [P]
    if F is not None:
        y = F.y(float(np.median(P[:, 0])), float(np.median(P[:, 2])))
        t = np.clip((P[:, 1] - y) / s_[1], 0, 2.0)
        all_.append(P - s_ * t[:, None])
    if ground is not None:
        t = np.clip((P[:, 2] - ground) / s_[2], 0, 2.5)
        all_.append(P - s_ * t[:, None])
    q = flat(np.concatenate(all_))
    a, b = q.min(0) - [more, more * 2], q.max(0) + [more, more * 2]
    return [float(max(0, a[0])), float(max(0, a[1])), float(min(1, b[0])), float(min(1, b[1]))]


def main(name, frames, moving, light, F=None, ground=None, also=None, marks=None):
    """OUT test PERCENT SAMPLES [frame ...] | OUT plate SAMPLES [PERCENT] | OUT frames PERCENT SAMPLES [frame ...]

    frames: name of each frame and the function that sets it up. moving: gives the things that are not in the plate.
    also: things in the plate that move in the frames whose name begins with f.
    marks: gives names and places in the first frame that the page may point at. They are kept as parts of the picture."""
    import bpy

    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    what = sys.argv[2]
    sc_ = bpy.context.scene
    if what == 'test':
        sc_.render.resolution_percentage = int(sys.argv[3])
        for f in sys.argv[5:] or [next(iter(frames))]:
            frames[f]()
            k.shoot(out / f'{name}_{f}.png', samples=int(sys.argv[4]))
            say(f)
    if what in ('plate', 'marks'):
        frames[next(iter(frames))]()
        spots = marks() if marks else {}
        places = flat(np.array(list(spots.values()), float)) if spots else []
        note = {n: [round(float(v), 4) for v in q] for n, q in zip(spots, places)}
        (out / f'{name}_marks.json').write_text(json.dumps(note))
        say(note)
    if what == 'plate':
        show(moving(), False)
        if len(sys.argv) > 4:
            sc_.render.resolution_percentage = int(sys.argv[4])
        k.shoot(out / f'{name}_plate.png', samples=int(sys.argv[3]))
    if what == 'frames':
        sc_.render.resolution_percentage = int(sys.argv[3])
        boxes = {}
        note = out / f'{name}_frames.json'
        for f in sys.argv[5:] or list(frames):
            frames[f]()
            boxes[f] = area(moving() + (also() if also and f[0] == 'f' else []), light, F, ground)
            k.shoot(out / f'{name}_{f}.png', boxes[f], int(sys.argv[4]))
            say(f, [round(v, 3) for v in boxes[f]])
            old = json.loads(note.read_text()) if note.exists() else {}
            note.write_text(json.dumps({**old, f: boxes[f]}))
    say('done')
