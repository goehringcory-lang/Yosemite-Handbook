"""Stoneman Bridge as a 3D model, built in the ten steps of the engineers' key (HAER CA-95, sheet 2).

    python bridge.py geometry.json OUT STEPS WIDTH SAMPLES [marks_in.json]      e.g. bridge.py geometry.json out A,B,C 1680 64

Needs Blender as a Python module: pip install bpy (5.0). Writes OUT/step_A.png and so on, and OUT/marks.json, the places in
the picture of the parts named in marks_in.json. All lengths in feet. x along the bridge, y across it (the reader stands at
negative y), z up from the river. The left half is whole. On the right half everything in front of the middle line of the road
is cut away.
"""

import json
import math
import random
import sys

import bpy  # first: it brings bmesh and mathutils
import bmesh
import numpy as np
from mathutils import Vector

geo = json.load(open(sys.argv[1]))
OUT = sys.argv[2]
STEPS = sys.argv[3].split(",")
W = int(sys.argv[4])
SAMPLES = int(sys.argv[5])
RES = (W, round(W * 800 / 1680))
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- measures
road = lambda x: 20.4 - 2.3 * (abs(x) / 102.5) ** 2
ARCH = [(-x, z) for x, z in geo["arch"]][::-1]  # from the crown to the right foot: (0,15.9) ... (36.3,1.4)
TOP = [(0, 17.75), (9.4, 17.1), (17, 16.0), (24, 14.3), (30.6, 11.2), (35.5, 7.3), (39.7, 3.5)]  # upper side of the concrete
half = lambda L: [(-x, z) for x, z in L[::-1]] + [q for q in L if q[0] > 0]


def smooth(L, n=6):  # Catmull-Rom through the points
    P = [np.array(p, float) for p in L]
    P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]
    o = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        for k in range(n):
            t = k / n
            o.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return [tuple(p) for p in o + [P[-2]]]


IN, EX = smooth(half(ARCH)), smooth(half(TOP))
GROUND = [
    (-116, 17.1),
    (-104, 16.9),
    (-97, 13.5),
    (-88, 10.6),
    (-78, 7.2),
    (-70, 4.2),
    (-66, 3.1),
    (-54, 3.0),
    (-46, 2.2),
    (-38, 0.9),
    (-33, -0.6),
    (-26, -2.6),
    (-20, -4.4),
    (-10, -5.0),
    (0, -5.6),
    (10, -6.0),
    (21, -6.3),
    (28, -4.8),
    (32, -1.6),
    (36, 0.9),
    (46, 2.2),
    (54, 3.0),
    (66, 3.1),
    (70, 4.2),
    (78, 7.2),
    (88, 10.6),
    (97, 13.5),
    (104, 16.9),
    (116, 17.1),
]
FOOT = [(36.3, 1.4), (39.7, 3.5), (57.3, -1.6), (57.3, -5.7), (42.8, -13.6), (36.3, -13.6)]
TFOOT = [(61.7, -2.6), (66.8, -2.6), (66.8, -5.7), (61.7, -5.7)]
TX = (54.9, 63.9)  # inner sides of the horse tunnel
FACE, WALL, IN_W = 21.0, 19.6, 18.2  # outer face, back of the stone, inner side of the concrete wall
BASE = -55
FRONT, BACK, SIDE = -33, 120, 116


# ---------- materials
def mat(name, base, rough=0.85, noise=None, bump=0, scale=1.0, attr=False, metal=0, alpha=1):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    col = None
    if attr:
        a = t.nodes.new("ShaderNodeVertexColor")
        a.layer_name = "col"
        col = a.outputs["Color"]
    if noise:
        co = t.nodes.new("ShaderNodeTexCoord")
        n = t.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = noise[0]
        n.inputs["Detail"].default_value = 8
        n.inputs["Roughness"].default_value = 0.65
        t.links.new(co.outputs["Object"], n.inputs["Vector"])
        r = t.nodes.new("ShaderNodeValToRGB")
        r.color_ramp.elements[0].position = 0.3
        r.color_ramp.elements[1].position = 0.72
        r.color_ramp.elements[0].color = (*noise[1], 1)
        r.color_ramp.elements[1].color = (*noise[2], 1)
        t.links.new(n.outputs["Fac"], r.inputs["Fac"])
        if col is not None:
            x = t.nodes.new("ShaderNodeMix")
            x.data_type = "RGBA"
            x.blend_type = "MULTIPLY"
            x.inputs["Factor"].default_value = 1
            t.links.new(col, x.inputs[6])
            t.links.new(r.outputs["Color"], x.inputs[7])
            col = x.outputs[2]
        else:
            col = r.outputs["Color"]
        if bump:
            n2 = t.nodes.new("ShaderNodeTexNoise")
            n2.inputs["Scale"].default_value = noise[0] * scale
            n2.inputs["Detail"].default_value = 10
            n2.inputs["Roughness"].default_value = 0.7
            t.links.new(co.outputs["Object"], n2.inputs["Vector"])
            u = t.nodes.new("ShaderNodeBump")
            u.inputs["Strength"].default_value = bump
            u.inputs["Distance"].default_value = 0.5
            t.links.new(n2.outputs["Fac"], u.inputs["Height"])
            t.links.new(u.outputs["Normal"], b.inputs["Normal"])
    if col is not None:
        t.links.new(col, b.inputs["Base Color"])
    else:
        b.inputs["Base Color"].default_value = (*base, 1)
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    return m


STONE = mat("stone", (0.5, 0.5, 0.5), 0.88, (1.1, (0.55, 0.55, 0.56), (1.15, 1.12, 1.06)), 0.55, 3, attr=True)
MORTAR = mat("mortar", (0.36, 0.345, 0.32), 0.95)
CONCRETE = mat("concrete", (0.6, 0.6, 0.58), 0.9, (0.5, (0.33, 0.40, 0.43), (0.46, 0.53, 0.56)), 0.08, 8)
CUTCON = mat("concrete cut", (0.42, 0.58, 0.66), 0.9, (3.0, (0.30, 0.49, 0.58), (0.46, 0.65, 0.73)), 0.05, 2)
SOIL = mat("soil", (0.2, 0.15, 0.1), 0.97, (0.55, (0.060, 0.047, 0.035), (0.150, 0.118, 0.086)), 0.4, 5)
GRASS = mat("bank", (0.2, 0.2, 0.1), 0.97, (0.35, (0.075, 0.095, 0.040), (0.215, 0.205, 0.095)), 0.5, 9)
PATH = mat("path", (0.4, 0.33, 0.24), 0.97, (1.2, (0.27, 0.215, 0.15), (0.42, 0.35, 0.26)), 0.3, 4)
CLAY = mat("figures", (0.86, 0.80, 0.66), 0.7)
HORSE = mat("horse", (0.26, 0.135, 0.065), 0.6)
BED = mat("river bed", (0.3, 0.28, 0.22), 0.95, (1.4, (0.16, 0.145, 0.115), (0.40, 0.37, 0.30)), 0.5, 2)
GRAVEL = mat("gravel", (0.5, 0.4, 0.28), 0.97, (3.2, (0.25, 0.185, 0.12), (0.62, 0.50, 0.35)), 0.8, 1.4)
WOOD = mat("wood", (0.55, 0.36, 0.18), 0.8, (2.2, (0.38, 0.235, 0.11), (0.68, 0.47, 0.25)), 0.12, 3)
PILE = mat("pile", (0.5, 0.3, 0.14), 0.85, (1.4, (0.36, 0.20, 0.085), (0.66, 0.41, 0.19)), 0.2, 3)
STEEL = mat("steel", (0.62, 0.20, 0.09), 0.45, metal=0.35)
ASPHALT = mat("asphalt", (0.05, 0.052, 0.055), 0.92, (6, (0.035, 0.036, 0.04), (0.085, 0.085, 0.088)), 0.25, 2)
CURB = mat("curb", (0.5, 0.49, 0.46), 0.85, (1.5, (0.40, 0.39, 0.37), (0.60, 0.59, 0.56)), 0.15, 4)


def layers(m):
    """river sand and gravel in faint layers, darker near the top"""
    t = m.node_tree
    b = t.nodes["Principled BSDF"]
    col = b.inputs["Base Color"].links[0].from_socket
    geo_ = t.nodes.new("ShaderNodeNewGeometry")
    mp = t.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (0.012, 0.012, 0.34)
    t.links.new(geo_.outputs["Position"], mp.inputs["Vector"])
    n = t.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 1
    n.inputs["Detail"].default_value = 4
    t.links.new(mp.outputs["Vector"], n.inputs["Vector"])
    r = t.nodes.new("ShaderNodeValToRGB")
    e = r.color_ramp.elements
    e[0].position = 0.36
    e[1].position = 0.64
    e[0].color = (0.72, 0.70, 0.68, 1)
    e[1].color = (1.42, 1.36, 1.26, 1)
    t.links.new(n.outputs["Fac"], r.inputs["Fac"])
    x = t.nodes.new("ShaderNodeMix")
    x.data_type = "RGBA"
    x.blend_type = "MULTIPLY"
    x.inputs["Factor"].default_value = 1
    t.links.new(col, x.inputs[6])
    t.links.new(r.outputs["Color"], x.inputs[7])
    t.links.new(x.outputs[2], b.inputs["Base Color"])


layers(SOIL)


def water():
    m = bpy.data.materials.new("water")
    m.use_nodes = True
    t = m.node_tree
    b = t.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (0.045, 0.19, 0.24, 1)
    b.inputs["Roughness"].default_value = 0.12
    b.inputs["Alpha"].default_value = 0.80
    n = t.nodes.new("ShaderNodeTexNoise")
    n.inputs["Scale"].default_value = 0.35
    n.inputs["Detail"].default_value = 5
    co = t.nodes.new("ShaderNodeTexCoord")
    mp = t.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (2.2, 0.45, 1)
    t.links.new(co.outputs["Object"], mp.inputs["Vector"])
    t.links.new(mp.outputs["Vector"], n.inputs["Vector"])
    u = t.nodes.new("ShaderNodeBump")
    u.inputs["Strength"].default_value = 0.35
    u.inputs["Distance"].default_value = 0.6
    t.links.new(n.outputs["Fac"], u.inputs["Height"])
    t.links.new(u.outputs["Normal"], b.inputs["Normal"])
    return m


WATER = water()

# ---------- shapes
PART = {}  # part name -> objects


def add(part, name, verts, faces, m, m2=None, second=None, smooth_=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    me.materials.append(m)
    if m2:
        me.materials.append(m2)
        for i in second:
            me.polygons[i].material_index = 1
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me)
    bm.free()
    if smooth_:
        me.shade_smooth()
    PART.setdefault(part, []).append(o)
    return o


def prism(part, name, poly, y0, y1, m, cap=None):
    """a flat shape (x, z) drawn out from y0 to y1; cap: another material for the side that faces the reader (y0)"""
    n = len(poly)
    v = [(x, y0, z) for x, z in poly] + [(x, y1, z) for x, z in poly]
    f = [list(range(n)), list(range(n, 2 * n))[::-1]] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)]
    o = add(part, name, v, f, m, cap, [0] if cap else None)
    return o


def box(part, name, x0, x1, y0, y1, z0, z1, m):
    return prism(part, name, [(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y0, y1, m)


def bar(part, a, b, r, m, n=8, name="bar"):
    a, b = Vector(a), Vector(b)
    d = b - a
    q = d.to_track_quat("Z", "Y")
    L = d.length
    c = [q @ Vector((r * math.cos(2 * math.pi * (i + 0.5) / n), r * math.sin(2 * math.pi * (i + 0.5) / n), 0)) for i in range(n)]
    return [tuple(a + p) for p in c] + [tuple(b + p) for p in c], [list(range(n))[::-1], list(range(n, 2 * n))] + [
        [i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)
    ]


def bars(part, name, L, m, n=8, smooth_=False):
    V, F = [], []
    for a, b, r in L:
        v, f = bar(part, a, b, r, m, n)
        k = len(V)
        V += v
        F += [[i + k for i in q] for q in f]
    return add(part, name, V, F, m, smooth_=smooth_)


def cut_by(poly, x0, x1):  # keep the part of a height line between x0 and x1
    xs = [p[0] for p in poly]
    zs = [p[1] for p in poly]
    return [(x0, float(np.interp(x0, xs, zs)))] + [p for p in poly if x0 < p[0] < x1] + [(x1, float(np.interp(x1, xs, zs)))]


# ground: a block, in front of the middle line only on the left
NEAR = 21.8  # beside the bridge the land keeps the shape of the drawing
gx, gz = np.array([p[0] for p in GROUND], float), np.array([p[1] for p in GROUND], float)


def height(x, y):
    """the land: the engineers' ground line under the bridge; farther off a flat valley floor and a river that bends"""
    away = max(0.0, abs(y) - NEAR)
    t = min(1.0, away / 24)
    t = t * t * (3 - 2 * t)
    if y > 0:
        x = x + 0.0052 * max(0, away - 6) ** 2
    z = float(np.interp(x, gx, gz))
    if z > 0:
        n = 0.5 * math.sin(x * 0.11 + y * 0.07) + 0.35 * math.sin(x * 0.23 - y * 0.19 + 2) + 0.2 * math.sin(x * 0.51 + y * 0.43)
        floor = 4.6 + 1.6 * min(1, (abs(x) - 36) / 60) if abs(x) > 36 else 4.6
        z = z * (1 - t) + min(z, floor) * t + n * t * min(1, z / 2.5)
    return z


def skin_mat(x, z):
    return 1 if z < 1.6 else 0


def land(name, xs, ys):
    """a sheet of ground that follows height(), with walls of soil down to the bottom of the block"""
    V, F, M = [], [], []
    for y in ys:
        V += [(x, y, height(x, y) + 0.12) for x in xs]
    n = len(xs)
    for j in range(len(ys) - 1):
        for i in range(n - 1):
            F.append([j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i])
            M.append(skin_mat(0, sum(V[k][2] for k in F[-1]) / 4))
    me = bpy.data.meshes.new(name)
    me.from_pydata(V, [], F)
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    me.materials.append(GRASS)
    me.materials.append(BED)
    for q, m in zip(me.polygons, M):
        q.material_index = m
    me.shade_smooth()
    PART.setdefault("ground", []).append(o)
    edge = (
        [(x, ys[0]) for x in xs]
        + [(xs[-1], y) for y in ys[1:]]
        + [(x, ys[-1]) for x in xs[::-1][1:]]
        + [(xs[0], y) for y in ys[::-1][1:]]
    )
    V = [(x, y, height(x, y) + 0.1) for x, y in edge] + [(x, y, BASE) for x, y in edge]
    k = len(edge)
    add("ground", name + " sides", V, [[i, i + 1, k + i + 1, k + i] for i in range(k - 1)], SOIL)


def ground():
    g = lambda a, b: cut_by(GROUND, a, b)
    # under the bridge: left, whole width; right, behind the cut, with the pits for the footings left open
    L = g(-SIDE, 0) + [(0, BASE), (-SIDE, BASE)]
    prism("ground", "ground left", L, -NEAR, 0, SOIL)
    prism("ground", "ground left back", L, 0, NEAR, SOIL)
    R = (
        g(0, 36.3)
        + [(36.3, -13.6), (42.8, -13.6), (57.3, -5.7), (66.8, -5.7), (66.8, 2.9)]
        + [p for p in g(66.8, SIDE)]
        + [(SIDE, BASE), (0, BASE)]
    )
    prism("ground", "ground right", R, 0, NEAR, SOIL)
    for a, b, y, m in ((-SIDE, -38, -NEAR, GRASS), (-38, 0, -NEAR, BED), (0, 36.3, -0.05, BED), (66.8, SIDE, -0.05, GRASS)):
        t = g(a, b)
        prism("ground", "skin", [(x, z + 0.12) for x, z in t] + [(x, z - 0.4) for x, z in t[::-1]], y, NEAR, m)
    # around it
    land("land front", np.linspace(-SIDE, 0, 95), np.linspace(FRONT, -NEAR, 14))
    land("land back", np.linspace(-SIDE, SIDE, 190), np.linspace(NEAR, BACK, 82))
    # the river
    w = [p for p in GROUND if p[1] < 0]
    lo = np.interp(0, [-0.6, 0.9], [-33, -38])
    hi = np.interp(0, [-1.6, 0.9], [32, 36])
    prism("ground", "river left", [(lo, 0)] + [p for p in w if p[0] < 0] + [(0, -5.6), (0, 0)], FRONT - 0.1, NEAR, WATER)
    prism("ground", "river right", [(0, 0), (0, -5.6)] + [p for p in w if p[0] > 0] + [(hi, 0)], 0.0, NEAR, WATER)
    xs = np.linspace(-SIDE + 0.5, SIDE - 0.5, 40)
    ys = np.linspace(NEAR, BACK - 0.3, 20)
    add(
        "ground",
        "river back",
        [(x, y, 0) for y in ys for x in xs],
        [[j * 40 + i, j * 40 + i + 1, (j + 1) * 40 + i + 1, (j + 1) * 40 + i] for j in range(19) for i in range(39)],
        WATER,
    )


ground()


# A: piles, driven 40 feet deep
def piles():
    L = []
    rows = [y for y in np.arange(0, 21, 3.4)]
    for x in (39.0, 42.2):
        L += [((x, y, -12.6), (x, y, -52.5), 0.5) for y in rows]
    d = np.array([8.4, 0, -14.5])
    n = np.array([7.9, 0, -14.5])
    n = n / np.linalg.norm(n)
    a, b = np.array([42.8, -13.6]), np.array([57.3, -5.7])
    for t in np.linspace(0.10, 0.92, 6):
        p = a + (b - a) * t
        for y in rows:
            s = np.array([p[0], y, p[1]])
            L.append((tuple(s - n * 1.0), tuple(s + n * (44 if t < 0.5 else 43)), 0.5))
    for x in (63.1, 65.3):
        L += [((x, y, -4.8), (x, y, -45.7), 0.5) for y in rows]
    bars("A", "piles", L, PILE, 12, True)


piles()

# B: footings
prism("B", "footing", FOOT, 0, FACE, CONCRETE, CUTCON)
prism("B", "tunnel footing", TFOOT, 0, FACE, CONCRETE, CUTCON)
prism(
    "B",
    "wing footing",
    [(66.8, 0.4), (77.5, 0.4), (77.5, 5.8), (103.5, 5.8), (103.5, 4.0), (79.3, 4.0), (79.3, -1.4), (66.8, -1.4)],
    14.5,
    FACE,
    CONCRETE,
)


# C: timber falsework
def falsework():
    B = []
    ribs_l = [-19.2, -15.2, -11.2, -7.2, -3.2]
    ribs_r = [0.8, 4.8, 8.8, 12.8, 16.8]
    zs = lambda x: float(np.interp(x, [p[0] for p in IN], [p[1] for p in IN]))
    gz = lambda x: float(np.interp(x, [p[0] for p in GROUND], [p[1] for p in GROUND]))
    for ribs, xs in ((ribs_l, np.arange(-33, 1, 5.5)), (ribs_r, np.arange(0, 34, 5.5))):
        for y in ribs:
            for x in xs:
                top = zs(x) - 1.3
                if top > gz(x) + 1:
                    B.append(((x, y, gz(x) - 0.5), (x, y, top), 0.38))
            for a, b in zip(xs[:-1], xs[1:]):  # braces
                B.append(((a, y, max(gz(a), 0.6)), (b, y, min(zs(a), zs(b)) - 2.0), 0.2))
                B.append(((b, y, max(gz(b), 0.6)), (a, y, min(zs(a), zs(b)) - 2.0), 0.2))
            for a, b in zip(IN[:-1], IN[1:]):  # the curved rib
                if (b[0] <= 0.01) if y < 0 else (a[0] >= -0.01):
                    B.append(((a[0], y, a[1] - 0.95), (b[0], y, b[1] - 0.95), 0.42))
        for x in xs:
            B.append(((x, ribs[0] - 0.8, 7.0 if abs(x) < 26 else 3.2), (x, ribs[-1] + 0.8, 7.0 if abs(x) < 26 else 3.2), 0.34))
    bars("C", "posts", B, WOOD, 4)
    # boards on top of the ribs
    dense = smooth(half(ARCH), 9)
    for a, b in zip(dense[:-1], dense[1:]):
        y0 = -20.8 if b[0] <= 0.01 else 0
        d = Vector((b[0] - a[0], 0, b[1] - a[1])).normalized() * 0.05
        prism(
            "C",
            "board",
            [(a[0] + d.x, a[1] - 0.5), (b[0] - d.x, b[1] - 0.5), (b[0] - d.x, b[1] - 0.04), (a[0] + d.x, a[1] - 0.04)],
            y0,
            20.8,
            WOOD,
        )
    # forms inside the horse tunnels
    for s, y0 in ((-1, -20.8), (1, 0)):
        for r, zz in ((4.45, None),):
            P = [(s * 59.4 + 4.45 * math.cos(t), 9.4 + 4.6 * math.sin(t)) for t in np.linspace(0, math.pi, 15)]
            for a, b in zip(P[:-1], P[1:]):
                prism(
                    "C",
                    "tunnel board",
                    [a, b, (b[0] + (s * 59.4 - b[0]) * 0.09, b[1] - 0.35), (a[0] + (s * 59.4 - a[0]) * 0.09, a[1] - 0.35)],
                    y0,
                    20.8,
                    WOOD,
                )
        for side in (-1, 1):
            for z in np.arange(3.1, 9.3, 0.9):
                box("C", "tunnel wall", s * 59.4 + side * 4.45 - 0.2, s * 59.4 + side * 4.45 + 0.2, y0, 20.8, z, z + 0.82, WOOD)


falsework()

# D, G, I: the stones, as the engineers drew them
GREY = [
    (0.40, 0.385, 0.36),
    (0.32, 0.32, 0.32),
    (0.46, 0.44, 0.40),
    (0.37, 0.35, 0.32),
    (0.28, 0.29, 0.30),
    (0.50, 0.475, 0.43),
    (0.43, 0.385, 0.33),
    (0.35, 0.36, 0.365),
]


def tidy(P, k=13):
    P = np.array(P)
    if len(P) > k:  # drop the corners that matter least
        P = list(map(tuple, P))
        while len(P) > k:
            w = [
                abs(
                    (P[i][0] - P[i - 1][0]) * (P[(i + 1) % len(P)][1] - P[i - 1][1])
                    - (P[i][1] - P[i - 1][1]) * (P[(i + 1) % len(P)][0] - P[i - 1][0])
                )
                for i in range(len(P))
            ]
            P.pop(int(np.argmin(w)))
        P = np.array(P)
    a = np.dot(P[:, 0], np.roll(P[:, 1], -1)) - np.dot(P[:, 1], np.roll(P[:, 0], -1))
    return P if a > 0 else P[::-1]


def stones(part, name, L, side, mirror=False, both=False, deep=1.4):
    """side -1: the face toward the reader, +1: the far face"""
    V, F, C = [], [], []
    yo, yi = side * FACE, side * (FACE - deep - 0.16)
    for s in L:
        P = tidy(s["p"])
        if mirror:
            P = (P * [-1, 1])[::-1]
        c = P.mean(0)
        n = len(P)
        r = random.random()
        out = side * (0.12 + 0.42 * r * min(1, s["a"] / 6))
        big = min(1, math.sqrt(s["a"]) / 2.2)
        yb = yi - side * 0.12 * random.random()  # no two backs in one plane
        rings = [(1.0, yb), (1.0, yo - side * 0.28), (0.955, yo + out * 0.25), (0.80 - 0.04 * big, yo + out * 0.8)]
        k = len(V)
        for f, y in rings:
            V += [(c[0] + (x - c[0]) * f, y, c[1] + (z - c[1]) * f) for x, z in P]
        V.append((c[0] + random.uniform(-0.1, 0.1), yo + out * 1.05, c[1] + random.uniform(-0.1, 0.1)))
        f = [[k + i for i in range(n)]]
        for a in range(3):
            f += [[k + a * n + i, k + a * n + (i + 1) % n, k + (a + 1) * n + (i + 1) % n, k + (a + 1) * n + i] for i in range(n)]
        f += [[k + 3 * n + i, k + 3 * n + (i + 1) % n, k + 4 * n] for i in range(n)]
        if both:
            pass
        F += f
        g = random.choice(GREY)
        w = random.uniform(0.82, 1.18)
        C += [(g[0] * w, g[1] * w, g[2] * w, 1)] * len(f)
    o = add(part, name, V, F, STONE)
    at = o.data.color_attributes.new("col", "FLOAT_COLOR", "CORNER")
    for p in o.data.polygons:
        for li in p.loop_indices:
            at.data[li].color = C[p.index]
    b = o.modifiers.new("b", "BEVEL")
    b.width = 0.10
    b.segments = 2
    b.limit_method = "ANGLE"
    b.angle_limit = math.radians(28)
    o.data.shade_smooth()
    return o


S = {k: [s for s in geo["stones"] if s["kind"] == k] for k in ("ring", "spandrel", "portal", "wing", "parapet", "parapet_far")}
FACEW = S["ring"] + S["spandrel"] + S["portal"]
stones("D", "near face", FACEW, -1)
stones("D", "far face left", FACEW, 1)
stones("D", "far face right", FACEW, 1, mirror=True)
stones("G", "near wing", S["wing"], -1)
stones("G", "far wing left", S["wing"], 1)
stones("G", "far wing right", S["wing"], 1, mirror=True)
stones("I", "near guard wall", S["parapet"], -1, deep=1.7)
stones("I", "far guard wall", S["parapet_far"], 1, deep=1.7)
stones("I", "far guard wall left", S["parapet"], 1, deep=1.7)


# the mortar behind them: the outline of each part of the wall
def outline(kinds):
    return geo["walls"][kinds]


if "walls" in geo:
    for part, kind in (("D", "face"), ("G", "wing")):
        for poly in geo["walls"][kind]:
            prism(part, "mortar", poly, -FACE + 0.22, -WALL, MORTAR)
            prism(part, "mortar far", poly, WALL, FACE - 0.22, MORTAR)
            prism(part, "mortar far r", [(-x, z) for x, z in poly][::-1], WALL, FACE - 0.22, MORTAR)
    for poly in geo["walls"]["parapet"]:
        prism("I", "mortar", poly, -FACE + 0.22, -WALL + 0.1, MORTAR)
        prism("I", "mortar", poly, WALL - 0.1, FACE - 0.22, MORTAR)
    for poly in geo["walls"]["parapet_far"]:
        prism("I", "mortar", poly, WALL - 0.1, FACE - 0.22, MORTAR)


# E: steel bars
def steel():
    L = []
    r = 0.10
    mid = lambda t: [((a[0] * (1 - t) + b[0] * t), (a[1] * (1 - t) + b[1] * t)) for a, b in zip(IN, EX)]
    lo, hi = mid(0.2), mid(0.8)
    # the engineers give a bar every 8 inches; one bar in three is drawn, and thicker, so that they can be told apart
    for line, ys in ((lo, 2.0), (hi, 2.0)):
        for y in np.arange(-19, 19.2, ys):
            for a, b in zip(line[:-1], line[1:]):
                if y < 0 and b[0] > 0.01:
                    continue
                L.append(((a[0], y, a[1]), (b[0], y, b[1]), r))
    for line in (lo, hi):
        d = 0
        for a, b in zip(line[:-1], line[1:]):
            d += math.hypot(b[0] - a[0], b[1] - a[1])
            if d >= 2:
                d = 0
                L.append(((a[0], -19 if a[0] <= 0 else 0.2, a[1]), (a[0], 19, a[1]), r * 0.8))
    for x in np.arange(1, 50, 1.5):  # upright bars in the far wall
        z0 = float(np.interp(x, [p[0] for p in EX], [p[1] for p in EX])) - 1 if x < 39.7 else 3
        for s in (1, -1):
            L.append(((s * x, 18.9, z0), (s * x, 18.9, road(x) - 0.6), r * 0.8))
    for z in np.arange(5, 20, 1.5):
        e = [p[0] for p in EX if p[0] >= 0 and p[1] > z]
        x0 = max(e) if e else 0
        for s in (1, -1):
            L.append(((s * x0, 18.9, z), (s * 50, 18.9, z), r * 0.8))
    # tunnel hoops
    for s in (1, -1):
        for y in np.arange(0.4 if s > 0 else -19, 19.2, 1.6):
            P = (
                [(s * 59.4 + 5.0, 3)]
                + [(s * 59.4 + 5.0 * math.cos(t), 9.4 + 5.2 * math.sin(t)) for t in np.linspace(0, math.pi, 10)]
                + [(s * 59.4 - 5.0, 3)]
            )
            for a, b in zip(P[:-1], P[1:]):
                L.append(((a[0], y, a[1]), (b[0], y, b[1]), r))
    bars("E", "bars", L, STEEL, 4)


steel()


# F: concrete
def concrete():
    R = [p for p in IN if p[0] >= -0.001]
    T = [p for p in EX if p[0] >= -0.001]
    prism("F", "arch right", R + T[::-1], 0, WALL, CONCRETE, CUTCON)
    L = [p for p in IN if p[0] <= 0.001]
    U = [p for p in EX if p[0] <= 0.001]
    prism("F", "arch left", L + U[::-1], -WALL, 0, CONCRETE)
    prism("F", "arch left back", L + U[::-1], 0, WALL, CONCRETE)
    x = np.linspace(0, 50.4, 24)
    low = lambda q: float(np.interp(q, [p[0] for p in T], [p[1] for p in T])) if q < 39.7 else 3.4 - (q - 39.7) * 0.28
    w = [(q, low(q) - 0.2) for q in x] + [(q, road(q) - 0.5) for q in x[::-1]]
    prism("F", "far wall right", w, IN_W, WALL, CONCRETE)
    prism("F", "far wall left", [(-a, b) for a, b in w][::-1], IN_W, WALL, CONCRETE)
    prism("F", "near wall", [(-a, b) for a, b in w][::-1], -WALL, -IN_W, CONCRETE)
    # tunnel: outside with sloped shoulders, inside round
    O = [(-5.65, -0.48), (-5.65, 13.2), (-3.4, 15.2), (0, 15.8), (3.4, 15.2), (5.65, 13.2), (5.65, -2.6)]
    I = (
        [(-4.5, -0.82), (-4.5, 9.4)]
        + [(4.5 * math.cos(t), 9.4 + 4.65 * math.sin(t)) for t in np.linspace(math.pi, 0, 17)]
        + [(4.5, -2.6)]
    )
    ring = O + I[::-1]
    prism("F", "tunnel right", [(p[0] + 59.4, p[1]) for p in ring], 0, WALL, CONCRETE, CUTCON)
    prism("F", "tunnel left", [(p[0] - 59.4, p[1]) for p in ring], -WALL, WALL, CONCRETE)
    w = [(69.2, 0.4), (77.5, 0.4), (77.5, 5.8), (102.5, 5.8)] + [(q, road(q) - 0.5) for q in np.linspace(102.5, 69.2, 8)]
    prism("F", "far wing right", w, IN_W, WALL, CONCRETE)
    prism("F", "near wing", [(-a, b) for a, b in w][::-1], -WALL, -IN_W, CONCRETE)
    prism("F", "far wing left", [(-a, b) for a, b in w][::-1], IN_W, WALL, CONCRETE)
    # over the tunnels, the walls run on
    w = [
        (q, float(np.interp(q, [50.4, 53.7, 56, 59.4, 62.8, 65.1, 69.2], [2, 13.2, 15.2, 15.8, 15.2, 13.2, 2])))
        for q in np.linspace(50.4, 69.2, 20)
    ] + [(69.2, road(60) - 0.5), (50.4, road(60) - 0.5)]
    prism("F", "far wall tunnel", w, IN_W, WALL, CONCRETE)
    prism("F", "far wall tunnel left", [(-a, b) for a, b in w][::-1], IN_W, WALL, CONCRETE)
    prism("F", "near wall tunnel", [(-a, b) for a, b in w][::-1], -WALL, -IN_W, CONCRETE)


concrete()


# H: gravel
def gravel():
    T = [p for p in EX if p[0] >= -0.001]
    top = [(q, road(q) - 0.75) for q in np.linspace(0, 104, 30)]
    under = T + [
        (48.6, 0.95),
        (53.75, -0.5),
        (53.75, 13.2),
        (56, 15.2),
        (59.4, 15.8),
        (62.8, 15.2),
        (65.05, 13.2),
        (65.05, 2.9),
        (69.5, 2.9),
        (69.5, 0.4),
        (77.5, 0.4),
        (77.5, 5.8),
        (104, 5.8),
    ]
    prism("H", "fill right", under + top[::-1], 0.02, IN_W, GRAVEL)
    prism("H", "backfill", [(65.07, 2.92), (66.8, 2.92), (66.8, -2.58), (65.07, -2.58)], 0.02, 21.8, SOIL)
    prism(
        "H",
        "tunnel floor",
        [(54.9, 3.0), (63.9, 3.0), (63.9, -2.6), (61.7, -2.6), (61.7, -5.7), (57.3, -5.7), (57.3, -1.6), (54.9, -0.9)],
        0.02,
        FACE + 1,
        SOIL,
    )
    prism("H", "fill left", [(-a, b) for a, b in under + top[::-1]][::-1], -IN_W, IN_W, GRAVEL)


gravel()


# J: road, curbs, walks
def deck():
    xs = np.linspace(-SIDE, SIDE, 59)

    def strip(name, x0, x1, y0, y1, lift, thick, m):
        q = [x for x in xs if x0 <= x <= x1]
        z = lambda x: road(x) if abs(x) < 104 else max(road(104) - (abs(x) - 104) * 0.03, 17.3)
        prism("J", name, [(x, z(x) + lift) for x in q] + [(x, z(x) + lift - thick) for x in q[::-1]], y0, y1, m)

    strip("asphalt left", -SIDE, 0, -13.3, 0, 0, 0.75, ASPHALT)
    strip("asphalt back", -SIDE, SIDE, 0, 13.3, 0, 0.75, ASPHALT)
    strip("curb near", -112, 0, -13.9, -13.3, 0.5, 1.2, CURB)
    strip("curb far", -112, 112, 13.3, 13.9, 0.5, 1.2, CURB)
    strip("walk near", -108, 0, -19.3, -13.9, 0.45, 1.2, CONCRETE)
    strip("walk far", -108, 108, 13.9, 19.3, 0.45, 1.2, CONCRETE)


deck()


# ---------- the walls bend outward at both ends of the bridge (sheet 2)
def flare(o, y_from):
    for v in o.data.vertices:
        d = abs(v.co.x) - 66
        if d > 0 and abs(v.co.y) > y_from:
            v.co.y += math.copysign(4.0 * min(1.2, d / 37) ** 1.7, v.co.y)


for part in PART:
    for o in PART[part]:
        n = o.name
        if part in "BDFGI" and any(k in n for k in ("wing", "guard", "mortar", "far wall", "near wall")):
            flare(o, 12)
        if part == "J" and ("walk" in n or "curb" in n):
            flare(o, 13)


# ---------- a horse path, stones on the shore, and figures for scale
def path():
    for x0, x1, y0, y1 in ((-63.6, -55.2, FRONT, 95), (55.2, 63.6, 21.9, 95)):
        ys = np.linspace(y0, y1, 60)
        V = []
        F = []
        for i, y in enumerate(ys):
            out = max(0, abs(y) - 24)
            w = -0.004 * out**2 * (1 if x0 < 0 else 0.2)
            z = max(3.32 if out == 0 else 0, height((x0 + x1) / 2 + w, y) + 0.35)
            V += [(x0 + w, y, z), (x1 + w, y, z), (x0 + w - 1.4, y, z - 1.2), (x1 + w + 1.4, y, z - 1.2)]
        for i in range(len(ys) - 1):
            a, b = 4 * i, 4 * i + 4
            F += [[a, a + 1, b + 1, b], [a + 2, a, b, b + 2], [a + 1, a + 3, b + 3, b + 1]]
        add("ground", "path", V, F, PATH)


path()


def boulders():
    R = random.Random(11)
    for i in range(70):
        left = i % 2 == 0
        y = R.uniform(FRONT + 2, 100) if left else R.uniform(24, 100)
        if left and -23 < y < 23:
            continue
        x = (R.uniform(-41, -31) if left else R.uniform(30, 40)) - 0.0052 * max(0, y - NEAR - 6) ** 2
        r = R.choice([0.7, 0.9, 1.1, 1.5, 2.2])
        z = height(x, y)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=(x, y, max(z, -0.4) + r * 0.15))
        o = bpy.context.object
        for v in o.data.vertices:
            k = (
                1
                + 0.22 * math.sin(v.co.x * 2.1 / r + i) * math.cos(v.co.y * 1.7 / r + 2 * i)
                + 0.12 * math.sin(v.co.z * 4 / r + i)
            )
            v.co *= k
        o.scale = (1.25, R.uniform(0.8, 1.1), 0.72)
        o.rotation_euler[2] = R.uniform(0, 3)
        o.data.shade_smooth()
        g = R.choice(GREY)
        at = o.data.color_attributes.new("col", "FLOAT_COLOR", "CORNER")
        for c in at.data:
            c.color = (*g, 1)
        o.data.materials.append(STONE)
        PART["ground"].append(o)


boulders()
LEAF = mat("leaves", (0.05, 0.1, 0.03), 0.9, (1.1, (0.020, 0.045, 0.016), (0.085, 0.135, 0.045)), 0.9, 3)
BARK = mat("bark", (0.2, 0.11, 0.06), 0.95, (2.0, (0.10, 0.055, 0.032), (0.26, 0.15, 0.09)), 0.8, 2)


def tree(x, y, h, seed):
    """a small conifer: rings of drooping branches"""
    R = random.Random(seed)
    z0 = height(x, y)
    V, F = [], []
    layers = int(h / 2.1)
    for i in range(layers):
        u = i / layers
        r = (1 - u) ** 0.85 * h * 0.19 + 0.35
        z = z0 + h * (0.12 + 0.86 * u)
        n = 11
        k = len(V)
        turn = R.random() * 6.3
        V.append((x, y, z + h * 0.13 * (1 - u * 0.4)))
        for j in range(n * 2):
            a = turn + math.pi * j / n
            q = r * (R.uniform(0.82, 1.12) if j % 2 == 0 else R.uniform(0.45, 0.62))
            V.append((x + q * math.cos(a), y + q * math.sin(a), z - (r * 0.32 if j % 2 == 0 else 0)))
        F += [[k, k + 1 + j, k + 1 + (j + 1) % (2 * n)] for j in range(2 * n)]
    add("ground", "tree", V, F, LEAF)
    bars("ground", "trunk", [((x, y, z0 - 0.5), (x, y, z0 + h * 0.8), h * 0.016 + 0.1)], BARK, 7)


def shrub(x, y, r, seed):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=r, location=(x, y, height(x, y) + r * 0.35))
    o = bpy.context.object
    R = random.Random(seed)
    for v in o.data.vertices:
        v.co *= R.uniform(0.72, 1.18)
    o.scale = (1.2, 1.1, 0.8)
    o.data.materials.append(LEAF)
    PART["ground"].append(o)


def plants():
    R = random.Random(5)
    n = 0
    for i in range(400):
        x, y = R.uniform(-112, 112), R.uniform(44, 116)
        z = height(x, y)
        if z < 3.4 or n >= 34 or abs(x + 62 + 0.004 * max(0, y - 24) ** 2) < 9 or abs(x - 59) < 8:
            continue
        tree(x, y, R.uniform(15, 27) * (1.12 if y > 85 else 0.85), i)
        n += 1
    for i in range(300):
        x, y = R.uniform(-112, 112), R.choice([R.uniform(25, 116), R.uniform(FRONT + 1, -25)])
        z = height(x, y)
        if (
            not 1.4 < z < 9
            or (y < 0 and x > -66)
            or abs(x + 62 + 0.004 * max(0, y - 24) ** 2) < 7
            or abs(x - 59) < 7
            or R.random() < 0.55
        ):
            continue
        shrub(x, y, R.uniform(0.9, 2.2), i)


plants()


def body(part, name, joints, links, m, at=(0, 0, 0), turn=0, size=1):
    names = list(joints)
    me = bpy.data.meshes.new(name)
    me.from_pydata([joints[k][0] for k in names], [(names.index(a), names.index(b)) for a, b in links], [])
    me.update()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    me.materials.append(m)
    k = o.modifiers.new("skin", "SKIN")
    k.use_smooth_shade = True
    for v, n in zip(me.skin_vertices[0].data, names):
        v.radius = joints[n][1] if isinstance(joints[n][1], tuple) else (joints[n][1],) * 2
    me.skin_vertices[0].data[0].use_root = True
    u = o.modifiers.new("sub", "SUBSURF")
    u.levels = u.render_levels = 2
    o.location = at
    o.rotation_euler[2] = turn
    o.scale = (size,) * 3
    PART.setdefault(part, []).append(o)
    return o


def person(part, at, turn, m=CLAY, ride=False):
    if ride:  # legs apart, sitting at 4.9 ft
        J = {
            "hip": ((0, 0, 5.15), 0.36),
            "chest": ((0, 0.05, 6.5), 0.42),
            "neck": ((0, 0.02, 7.05), 0.17),
            "head": ((0, 0.05, 7.55), 0.33),
            "hat": ((0, 0.05, 7.86), 0.30),
            "e1": ((0.62, 0.35, 6.0), 0.13),
            "h1": ((0.3, 1.05, 5.75), 0.12),
            "e2": ((-0.62, 0.35, 6.0), 0.13),
            "h2": ((-0.3, 1.05, 5.75), 0.12),
            "k1": ((0.85, 0.75, 4.35), 0.20),
            "f1": ((0.92, 0.35, 2.95), 0.16),
            "t1": ((0.94, 0.85, 2.8), 0.13),
            "k2": ((-0.85, 0.75, 4.35), 0.20),
            "f2": ((-0.92, 0.35, 2.95), 0.16),
            "t2": ((-0.94, 0.85, 2.8), 0.13),
        }
        L = [
            ("hip", "chest"),
            ("chest", "neck"),
            ("neck", "head"),
            ("head", "hat"),
            ("chest", "e1"),
            ("e1", "h1"),
            ("chest", "e2"),
            ("e2", "h2"),
            ("hip", "k1"),
            ("k1", "f1"),
            ("f1", "t1"),
            ("hip", "k2"),
            ("k2", "f2"),
            ("f2", "t2"),
        ]
    else:
        J = {
            "hip": ((0, 0, 2.95), 0.36),
            "chest": ((0, 0, 4.4), 0.42),
            "neck": ((0, 0, 4.95), 0.17),
            "head": ((0, 0.03, 5.42), 0.33),
            "hat": ((0, 0.03, 5.72), 0.30),
            "e1": ((0.68, 0.05, 3.7), 0.13),
            "h1": ((0.72, 0.35, 2.95), 0.12),
            "e2": ((-0.68, 0.05, 3.7), 0.13),
            "h2": ((-0.72, 0.3, 2.95), 0.12),
            "k1": ((0.25, 0.06, 1.6), 0.21),
            "f1": ((0.28, 0, 0.25), 0.16),
            "t1": ((0.3, 0.42, 0.12), 0.13),
            "k2": ((-0.25, -0.05, 1.6), 0.21),
            "f2": ((-0.28, -0.1, 0.25), 0.16),
            "t2": ((-0.3, 0.32, 0.12), 0.13),
        }
        L = [
            ("hip", "chest"),
            ("chest", "neck"),
            ("neck", "head"),
            ("head", "hat"),
            ("chest", "e1"),
            ("e1", "h1"),
            ("chest", "e2"),
            ("e2", "h2"),
            ("hip", "k1"),
            ("k1", "f1"),
            ("f1", "t1"),
            ("hip", "k2"),
            ("k2", "f2"),
            ("f2", "t2"),
        ]
    return body(part, "person", J, L, m, at, turn)


def horse(part, at, turn):
    J = {
        "rump": ((0, -2.35, 4.35), (0.78, 0.86)),
        "mid": ((0, -0.6, 4.05), (0.74, 0.92)),
        "front": ((0, 1.35, 4.2), (0.70, 0.92)),
        "n1": ((0, 2.35, 5.35), (0.36, 0.58)),
        "n2": ((0, 3.0, 6.35), (0.27, 0.42)),
        "poll": ((0, 3.3, 6.75), (0.25, 0.32)),
        "jaw": ((0, 3.85, 6.25), (0.24, 0.30)),
        "nose": ((0, 4.4, 5.55), (0.17, 0.19)),
        "tail0": ((0, -3.15, 4.55), 0.16),
        "tail1": ((0, -3.55, 3.6), 0.22),
        "tail2": ((0, -3.5, 2.1), 0.12),
    }
    L = [
        ("rump", "mid"),
        ("mid", "front"),
        ("front", "n1"),
        ("n1", "n2"),
        ("n2", "poll"),
        ("poll", "jaw"),
        ("jaw", "nose"),
        ("rump", "tail0"),
        ("tail0", "tail1"),
        ("tail1", "tail2"),
    ]
    for s, a, b in ((1, 0.35, -0.15), (-1, -0.45, 0.25)):
        J.update(
            {
                f"fa{s}": ((s * 0.42, 1.45 + a * 0.4, 2.95), 0.27),
                f"fb{s}": ((s * 0.42, 1.45 + a, 1.75), 0.18),
                f"fc{s}": ((s * 0.42, 1.4 + a * 1.2, 0.5), 0.13),
                f"fd{s}": ((s * 0.42, 1.55 + a * 1.2, 0.12), 0.18),
                f"ba{s}": ((s * 0.45, -2.45 + b * 0.4, 2.95), 0.36),
                f"bb{s}": ((s * 0.45, -2.85 + b, 1.85), 0.19),
                f"bc{s}": ((s * 0.45, -2.65 + b * 1.2, 0.5), 0.14),
                f"bd{s}": ((s * 0.45, -2.5 + b * 1.2, 0.12), 0.18),
            }
        )
        L += [
            ("front", f"fa{s}"),
            (f"fa{s}", f"fb{s}"),
            (f"fb{s}", f"fc{s}"),
            (f"fc{s}", f"fd{s}"),
            ("rump", f"ba{s}"),
            (f"ba{s}", f"bb{s}"),
            (f"bb{s}", f"bc{s}"),
            (f"bc{s}", f"bd{s}"),
        ]
    body(part, "horse", J, L, HORSE, at, turn)


horse("J", (-59.8, -26.5, 3.3), math.radians(148))
person("J", (-59.8, -26.5, 3.3), math.radians(148), ride=True)
person("crew", (-46, -26.5, 1.9), math.radians(200))
person("crew", (-43.2, -28, 1.4), math.radians(150))

# ---------- light, camera
sun = bpy.data.lights.new("sun", "SUN")
sun.energy = 3.3
sun.angle = math.radians(4)
sun.color = (1, 0.95, 0.87)
so = bpy.data.objects.new("sun", sun)
so.rotation_euler = (math.radians(50), math.radians(0), math.radians(-22))
scene.collection.objects.link(so)
w = bpy.data.worlds.new("w")
scene.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (0.60, 0.72, 0.84, 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.55
cam = bpy.data.cameras.new("cam")
co = bpy.data.objects.new("cam", cam)
scene.collection.objects.link(co)
scene.camera = co
target = Vector((0, 0, -5.5))
az, el, dist = math.radians(13), math.radians(17), 560
co.location = target + Vector((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))) * dist
co.rotation_euler = (target - co.location).to_track_quat("-Z", "Y").to_euler()
cam.sensor_width = 36
cam.lens = 36 / (2 * math.tan(math.radians(13.35)))
cam.clip_end = 3000

r = scene.render
r.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 5
scene.cycles.transparent_max_bounces = 6
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.03
r.resolution_x, r.resolution_y = RES
r.film_transparent = True
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
r.use_persistent_data = True
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.view_settings.exposure = 0.25

SHOW = {
    "A": "A",
    "B": "AB",
    "C": "ABC",
    "D": "ABCD",
    "E": "ABCDE",
    "F": "ABCDEF",
    "G": "ABDFG",
    "H": "ABDFGH",
    "I": "ABDFGHI",
    "J": "ABDFGHIJ",
}
for s in STEPS:
    for k, L in PART.items():
        for o in L:
            o.hide_render = k != "ground" and k not in SHOW[s] and not (k == "crew" and s != "J")
    r.filepath = f"{OUT}/step_{s}.png"
    bpy.ops.render.render(write_still=True)
    print("done", s, flush=True)
# where things are in the picture
from bpy_extras.object_utils import world_to_camera_view as wc

MARK = json.load(open(sys.argv[6])) if len(sys.argv) > 6 else {}
json.dump(
    {k: [round(q, 4) for q in (lambda c: (c.x, 1 - c.y))(wc(scene, co, Vector(p)))] for k, p in MARK.items()},
    open(f"{OUT}/marks.json", "w"),
)
