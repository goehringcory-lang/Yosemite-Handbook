"""The ground of the meadow, and the face of the cut: two real soil cores from one wetland, side by side.
Left the fen (peat), right the wet meadow (loam and gravel). Depths and Munsell colors are the crew's."""

import math

import bpy
import numpy as np

import kit3d as k
import plants as p
from kit_np import fbm, smooth

X0, X1 = -4.7, 4.7  # the cut, in meters
DEEP = 1.42
# top and bottom in centimeters, color as sRGB of the crew's Munsell code, kind
FEN = [
    (0, 25, "#463937", "peat"),
    (25, 55, "#4a382c", "peat"),
    (55, 64, "#a79072", "ash"),
    (64, 84, "#463937", "peat"),
    (84, 114, "#463938", "peat"),
    (114, 128, "#3e3c33", "sand"),
    (128, 160, "#453936", "loam"),
]
MEADOW = [
    (0, 36, "#453936", "loam"),
    (36, 47, "#574437", "gravel"),
    (47, 69, "#5d4322", "loam"),
    (69, 160, "#76603f", "grit"),  # the crew wrote no color for this part: a guess
]
KIND = {"peat": 0, "loam": 1, "gravel": 2, "grit": 3, "sand": 4, "ash": 5}
WELLS = {"fen": -1.55, "meadow": 1.18}


def height(x, y):
    """The surface: hummocks in the fen, an even meadow, and a rise to the dry edge at the right."""
    x, y = np.asarray(x, float), np.asarray(y, float)
    fen = 1 - smooth(x + 0.10 * y, -0.7, 0.5)
    h = 0.012 * fbm(x * 0.9, y * 0.9, 21, 3) + 0.006 * fbm(x * 4.2, y * 4.2, 22, 3)
    lumps = fbm(x * 1.45 + 7, y * 1.45, 23, 3)
    h = h + fen * (0.075 * np.maximum(smooth(lumps, -0.10, 0.34), 0.85 * smooth(y, 0.55, 0.12)) - 0.045)
    # a pool in the fen
    e = np.hypot((x + 2.62 + 0.12 * fbm(y * 3, x * 2, 25, 2)) / 0.86, (y - 0.86) / 0.62) + 0.22 * fbm(
        x * 2.3, y * 2.3, 26, 3
    )
    h = h - 0.085 * smooth(e, 1.10, 0.55) * smooth(y, 0.16, 0.34)
    h = h + 0.16 * smooth(x, 2.3, 4.9) + 0.30 * smooth(x, 4.2, 11)
    far = smooth(y, 6, 40)
    return h * (1 - 0.6 * far) + 0.35 * far * fbm(x * 0.05, y * 0.05, 24, 3)


def taper(x):
    """How deep the peat reaches: a basin that thins out toward the meadow."""
    return 1.75 * smooth(-np.asarray(x, float), -0.42, 1.25)


def face_colors(x, d):
    """Color and kind at x and the depth d below the surface."""
    n1 = fbm(x * 1.1, d * 1.4, 31, 4)
    n2 = fbm(x * 7.0, d * 9.0, 32, 4)
    n3 = fbm(x * 26, d * 34, 33, 3)
    dd = d + 0.030 * n1 + 0.010 * n2 + 0.004 * n3
    in_fen = (dd + 0.05 * n1) < taper(x + 0.10 * n2)
    out = np.zeros(x.shape + (3,))
    kind = np.zeros(x.shape, int)
    for rows, where in ((FEN, in_fen), (MEADOW, ~in_fen)):
        for a, b, c, kd in rows:
            q = where & (dd >= a / 100 - (0.5 if a == 0 else 0)) & (dd < b / 100)
            out[q] = p.lin(c)
            kind[q] = KIND[kd]
    # the pale band is thin and torn in places, and mixed with peat at its edges
    da = d + 0.030 * n1 + 0.013 * n2
    inside = np.minimum(da - 0.555, 0.640 - da) / 0.042
    torn = (kind == KIND["ash"]) & (
        inside < 0.42 + 0.95 * fbm(x * 17, d * 46, 34, 4) + 0.9 * fbm(x * 1.9, d * 0.5, 38, 3)
    )
    out[torn] = p.lin("#4a382c")
    kind[torn] = KIND["peat"]
    grain = 1 + 0.34 * n3 + 0.22 * n2
    fibre = fbm(x * 14, d * 150, 35, 3)
    grain = np.where(kind == 0, grain * (1 + 0.45 * fibre), grain)
    grit = fbm(x * 95, d * 95, 36, 2)
    grain = np.where((kind == 3) | (kind == 4), grain * (1 + 0.55 * grit), grain)
    grain = np.where(kind == 5, grain * (0.86 + 0.5 * fbm(x * 5, d * 70, 39, 3)), grain)
    out = out * np.clip(grain, 0.35, 2.2)[..., None]
    # rusty spots where water comes and goes
    rust = smooth(fbm(x * 15, d * 19, 37, 4), 0.16, 0.40) * smooth(d, 0.40, 0.60) * smooth(d, 1.35, 0.85) * (~in_fen)
    out = out * (1 - 0.40 * rust[..., None]) + p.lin("#9a5a2c") * 0.40 * rust[..., None]
    # sod: brown roots and leaves at the top
    sod = np.exp(-np.clip(d, 0, 1) / 0.035)
    out = out * (1 - 0.55 * sod[..., None]) + p.lin("#6b4f30") * 0.55 * sod[..., None]
    return out, kind


def soil_material():
    """Dry above the water, dark and shining below it: the node WET is 0 or 1 (shoot.py)."""
    old = bpy.data.materials.get("soil")
    if old:
        return old
    q = k.Nodes("soil")
    w = q.at("Object")
    c = q.n("Attribute", attribute_name="Col").outputs["Color"]
    peat = q.n("Attribute", attribute_name="Col").outputs["Alpha"]  # how much of it is peat
    wet = q.n("Value", name="WET")
    wet.outputs[0].default_value = 0
    wet = wet.outputs[0]
    fine = q.noise(w, 210, 4, 0.65)
    mid = q.noise(w, 34, 5, 0.6)
    crumb = q.cells(w, 62, "F1")
    strand = q.noise(q.at("Object", (0.10, 1, 1)), 190, 4, 0.6)
    c = q.mix(q.ramp(fine, 0.34, 0.66), q.mix(0.55, c, (0, 0, 0)), q.mix(0.06, c, (0.5, 0.40, 0.28)))
    c = q.mix(q.math("MULTIPLY", peat, q.ramp(strand, 0.55, 0.72)), c, q.mix(0.35, c, p.lin("#8a6a42")))
    h1 = q.math(
        "ADD",
        q.math("MULTIPLY", fine, 0.40),
        q.math("ADD", q.math("MULTIPLY", mid, 0.7), q.math("MULTIPLY", crumb, 0.55)),
    )
    h2 = q.math("ADD", q.math("MULTIPLY", strand, 0.8), q.math("MULTIPLY", mid, 0.5))
    m = q.n("Mix", data_type="FLOAT")
    q.put(peat, m.inputs[0])
    q.put(h1, m.inputs[2])
    q.put(h2, m.inputs[3])
    h = m.outputs[0]
    g = q.n("Gamma")
    q.put(c, g.inputs[0])
    g.inputs[1].default_value = 1.22
    c = q.mix(wet, c, q.mix(0.16, g.outputs[0], (0.015, 0.05, 0.08)))
    rough = q.math("SUBTRACT", 0.95, q.math("MULTIPLY", wet, q.ramp(mid, 0.3, 0.7, 0.66, 0.45)))
    return q.done(c, rough, q.bump(h, 0.75, 0.005), Coat_Weight=q.math("MULTIPLY", wet, 0.30), Coat_Roughness=0.16)


def grid_mesh(name, V, nx, ny, mat, C=None, A=None):
    i = np.arange(nx * ny).reshape(ny, nx)
    f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    o = k.mesh(name, V.reshape(-1, 3), f, mat)
    if C is not None:
        a = o.data.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="POINT")
        C = C.reshape(-1, 3)
        a.data.foreach_set("color", np.c_[C, np.zeros(len(C)) if A is None else A.ravel()].astype("f4").ravel())
    return o


class Land:
    def __init__(self, step=0.0045, holes=()):
        """holes: rounds or tunnels in the face: (x, depth of the middle, half width, half height, how far in)"""
        self.r = np.random.default_rng(5)
        self.holes = holes
        self.face(step)
        self.ground()
        self.stones()
        self.roots()

    def hole(self, x, d):
        q = np.zeros(np.broadcast(x, d).shape)
        for hx, hd, rx, rz, deep in self.holes:
            e = np.sqrt(((x - hx) / rx) ** 2 + ((d - hd) / rz) ** 2 + 0.0) + 0.06 * fbm(
                np.asarray(x) * 40, np.asarray(d) * 40, 71, 3
            )
            q = np.maximum(q, deep * smooth(1.10 - e, 0.0, 0.42))
        return q

    def relief(self, x, d):
        """How far the face stands back from the plane of the cut."""
        a = (
            0.016 * fbm(x * 3.1, d * 3.6, 41, 4)
            + 0.008 * fbm(x * 13, d * 15, 42, 3)
            + 0.0035 * fbm(x * 45, d * 48, 43, 2)
        )
        a = a - 0.012 * np.exp(-np.clip(d, 0, 9) / 0.05)  # the sod hangs over a little
        return a + self.hole(x, d)

    def face(self, step):
        nx, nz = int((X1 - X0) / step), int(1.55 / step)
        x = np.linspace(X0, X1, nx)
        top = height(x, 0 * x)
        t = np.linspace(0, 1, nz)[:, None]
        d = t * (DEEP + 0.12)
        X, D = np.broadcast_arrays(x[None], d)
        Z = top[None] - D
        C, K = face_colors(X, D)
        Y = self.relief(X, D)
        dark = np.clip(1 - self.hole(X, D) * 7, 0.25, 1)
        self.kind = lambda a, b: face_colors(np.atleast_1d(np.asarray(a, float)), np.atleast_1d(np.asarray(b, float)))[
            1
        ]
        grid_mesh("face", np.stack([X, Y, Z], -1), nx, nz, soil_material(), C * dark[..., None], (K == 0) * 1.0)
        # the sides of the block, seen only at the edges of the picture
        self.top = top

    def ground(self):
        q = k.Nodes("ground")
        w = q.at("Object")
        n = q.noise(w, 9, 5)
        c = q.mix(q.ramp(n, 0.35, 0.65), p.lin("#3f3122"), p.lin("#6d5a38"))
        c = q.mix(
            q.ramp(q.noise(w, 2.1, 4), 0.42, 0.60),
            c,
            q.mix(q.ramp(q.noise(w, 60, 3), 0.3, 0.7), p.lin("#4c5c25"), p.lin("#7c8a3a")),
        )
        # farther away the plants melt into one color
        cam = q.n("CameraData").outputs["View Distance"]
        far = q.mix(
            q.ramp(q.noise(q.at("Object", (1, 0.25, 1)), 0.22, 5), 0.36, 0.64), p.lin("#71823a"), p.lin("#a59a52")
        )
        c = q.mix(q.ramp(cam, 14, 42), c, far)
        c = q.mix(q.ramp(cam, 40, 500, 0, 0.45), c, p.lin("#93955c"))
        mat = q.done(c, 0.95, q.bump(q.noise(w, 70, 4), 0.6, 0.01))
        xs = np.concatenate(
            [
                np.linspace(-260, -12, 70),
                np.linspace(-12, -5, 60)[1:],
                np.linspace(-5, 5, 1100)[1:],
                np.linspace(5, 12, 60)[1:],
                np.linspace(12, 260, 70)[1:],
            ]
        )
        ys = np.concatenate(
            [
                np.linspace(0, 1, 110) ** 1.0 * 1.0,
                np.linspace(1, 8, 260)[1:],
                8 + (np.linspace(0, 1, 150)[1:] ** 2.2) * 520,
            ]
        )
        X, Y = np.meshgrid(xs, ys)
        Z = height(X, Y)
        # the front edge follows the face
        Y = Y.copy()
        Y[0] = self.relief(X[0], 0 * X[0])
        grid_mesh("ground", np.stack([X, Y, Z], -1), len(xs), len(ys), mat)
        w = k.Nodes("water")
        rip = w.noise(w.at("Object"), 14, 3)
        water = w.done((0.012, 0.018, 0.016), 0.03, w.bump(rip, 0.05, 0.004), Specular_IOR_Level=0.6)
        k.mesh(
            "pools",
            [(-9, 0.10, -0.012), (0.2, 0.10, -0.012), (0.2, 14, -0.012), (-9, 14, -0.012)],
            [(0, 1, 2, 3)],
            water,
            False,
        )

    # ---------- things that stick out of the cut
    def stones(self):
        r = self.r
        q = k.Nodes("granite")
        w = q.at("Object")
        c = q.mix(q.ramp(q.noise(w, 260, 2), 0.42, 0.56), (0.36, 0.33, 0.29), (0.07, 0.07, 0.07))
        c = q.mix(q.ramp(q.noise(w, 90, 2), 0.55, 0.62), c, (0.40, 0.31, 0.24))
        o = q.n("ObjectInfo").outputs["Random"]
        c = q.mix(q.math("MULTIPLY", o, 0.75), c, (0.16, 0.12, 0.08))
        wet = q.n("Value", name="WET")
        wet.outputs[0].default_value = 0
        mat = q.done(
            c, q.math("SUBTRACT", 0.8, q.math("MULTIPLY", wet.outputs[0], 0.6)), q.bump(q.noise(w, 120, 4), 0.4, 0.002)
        )
        import bmesh

        shapes = []
        for j in range(7):
            bm = bmesh.new()
            bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1)
            v = np.array([q.co[:] for q in bm.verts])
            f = np.array([[a.index for a in g.verts] for g in bm.faces])
            bm.free()
            n = v / np.linalg.norm(v, axis=1, keepdims=True)
            s = 1 + 0.20 * fbm(n[:, 0] * 1.7 + j * 9, n[:, 1] * 1.7 + n[:, 2] * 1.3, 50 + j, 3)
            v = n * s[:, None] * [1.0, r.uniform(0.7, 0.95), r.uniform(0.55, 0.85)]
            o = k.mesh(f"stone{j}", v, f, mat)
            o.location = (0, 0, -99)
            shapes.append(o.data)
        N = 11000
        x, d = r.uniform(X0, X1, N), r.uniform(0.02, DEEP + 0.08, N)
        kd = self.kind(x, d)
        chance = np.select([kd == 2, kd == 3, kd == 4, kd == 1, kd == 0], [0.75, 0.62, 0.40, 0.025, 0.0], 0.0)
        keep = r.random(N) < chance
        top = height(x, 0 * x)
        for a, b, t, q in zip(x[keep], d[keep], top[keep], kd[keep]):
            s = min(0.034, 0.0019 / max(0.02, r.random()) ** 0.80) * (1.0 if q in (2, 3) else 0.6)
            if self.hole(np.array([a]), np.array([b]))[0] > 0.004 or any(abs(a - w) < 0.05 + s for w in WELLS.values()):
                continue
            o = bpy.data.objects.new("stone", shapes[r.integers(7)])
            o.location = (a, float(self.relief(np.array([a]), np.array([b]))[0]) + s * 0.25, t - b)
            o.scale = (s, s, s)
            o.rotation_euler = r.uniform(0, 6.28, 3)
            bpy.context.scene.collection.objects.link(o)

    def roots(self):
        """Roots that hang out of the cut: many in the sod, fewer and fewer below."""
        r = self.r
        b = p.B()
        tones = [p.lin("#8f6e49"), p.lin("#6d4e33"), p.lin("#b0956b"), p.lin("#52392a")]
        for i in range(9000):
            x = r.uniform(X0, X1)
            fen = x < -0.3
            d = r.exponential(0.075 if fen else 0.085)
            if d > 0.80 or any(abs(x - w) < 0.05 for w in WELLS.values()):
                continue
            L = r.uniform(0.02, 0.10) * (1.5 if d > 0.15 else 1)
            n = 9
            a = r.normal(math.pi / 2, 0.75)
            t = np.linspace(0, 1, n)
            curl = (
                r.normal(0, 0.010) * np.sin(t * math.pi)
                + r.normal(0, 0.004) * np.sin(t * 2 * math.pi + r.uniform(0, 6))
                + r.normal(0, 0.002) * np.sin(t * 5 * math.pi)
            )
            xs = x + np.cos(a) * L * t - np.sin(a) * curl * L / 0.05
            ds = np.clip(d + np.sin(a) * L * t + np.cos(a) * curl * L / 0.05, 0.0, 1.3)
            y = self.relief(xs, ds) - 0.0010 - 0.010 * np.sin(t * math.pi) * r.random()
            if self.hole(xs, ds).max() > 0.004:
                continue
            z = height(xs, 0 * xs) - ds
            rad = r.choice([0.00025, 0.00045, 0.0008, 0.0015], p=[0.52, 0.32, 0.135, 0.025])
            b.stem(
                np.stack([xs, y, z], -1),
                np.linspace(rad, rad * 0.35, n),
                tones[r.integers(4)] * r.uniform(0.6, 1.2),
                4,
                p.WOOD,
            )
        import mats

        me = mats.build("roots", b)
        mats.place(me, (0, 0, 0))
