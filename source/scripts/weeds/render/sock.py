"""A hiker's ankle after a walk through dry grass, with the seeds of nine weeds at their true size.

    python sock.py <picture.png> [width] [samples]

It also writes <picture>.json: where each of the nine seeds stands in the picture. One unit is one centimeter.
"""

import json
import sys
from pathlib import Path

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

import stage
from shapes import SEEDS, bend, join, tube, unit

OUT = Path(sys.argv[1])
WIDTH = int(sys.argv[2]) if len(sys.argv) > 2 else 960
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 32
rng = np.random.default_rng(11)

WIDE, TALL = 31.0, 10.0  # the picture, in centimeters
s = stage.reset(WIDTH, round(WIDTH * TALL / WIDE), SAMPLES)
mats = stage.seed_materials()

# ---------- the leg: an oval tube, a little wider toward the top. a: angle, 0 faces the camera (-y), and x is to the right
LOW, HIGH = -1.6, 11.6


def leg(a, h, out=0.0):
    a, h, out = np.broadcast_arrays(np.asarray(a, float), np.asarray(h, float), np.asarray(out, float))
    wide = 3.75 + 0.45 * np.clip(h / 11, 0, 1.2) ** 1.6 + 0.30 * np.exp(-((h + 0.6) ** 2) / 3)
    deep = 4.25 + 0.55 * np.clip(h / 11, 0, 1.2) ** 1.4 + 0.30 * np.exp(-((h + 0.6) ** 2) / 3)
    # soft folds in the wool above the boot
    fold = 0.10 * np.sin(h * 2.3 + 0.9 * np.sin(a * 1.3)) * np.exp(-((h - 0.8) ** 2) / 5)
    rib = -0.085 * np.clip(np.cos(a * RIBS), -0.2, 1) ** 3
    r = out + fold + rib
    return np.stack([(wide + r) * np.sin(a), -(deep + r) * np.cos(a), h], -1)


# ---------- the wool: every loop of the yarn
STITCH, COURSE = 0.31, 0.225  # width and height of a loop
ROUND = 2 * np.pi * 4.1
AROUND = int(ROUND / STITCH / 4) * 4  # loops around the leg
RIBS = AROUND // 4
STEP = 18
SPAN = 0.62  # how far around the leg the wool goes, as a part of half a turn


def yarn():
    keep = np.arange(-int(AROUND * SPAN / 2), int(AROUND * SPAN / 2))
    t = np.arange(len(keep) * STEP + 1) / STEP * 2 * np.pi
    k = STITCH / (2 * np.pi)
    rows = []
    for c in range(int((HIGH - LOW) / COURSE)):
        x = (t + 1.5 * np.sin(2 * t)) * k + keep[0] * STITCH
        y = LOW + c * COURSE + 4.0 * np.cos(t) * COURSE / 4.5
        z = -np.cos(2 * t) * 0.055
        a = x / ROUND * 2 * np.pi
        wob = rng.normal(0, 0.006, len(t))
        rows.append(leg(a, y + wob, z + 0.05))
    return rows


lines = yarn()
RADIUS = 0.058


def ropes(lines, radius, sides=9):
    """Many tubes as one mesh, with a place along the yarn and around it for the pattern of the plies."""
    pts, faces, uv, m = [], [], [], 0
    for q, line in enumerate(lines):
        p, f = tube(line, radius * (1 + 0.10 * np.sin(np.arange(len(line)) * 0.37 + q)), sides, close=False)
        pts.append(p)
        faces.append(f + m)
        m += len(p)
        along = np.r_[0, np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))] + q * 3.7
        uv.append(
            np.c_[np.repeat(along, sides), np.tile(np.arange(sides) / sides, len(line)), np.full(len(p), q * 0.137 % 1)]
        )
    return np.vstack(pts), np.vstack(faces), np.vstack(uv)


def wool():
    m = bpy.data.materials.new("wool")
    if hasattr(m, "use_nodes"):
        m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED")
    at = n.new("ShaderNodeAttribute")
    at.attribute_name = "yarn"
    part = n.new("ShaderNodeSeparateXYZ")
    l.new(at.outputs["Vector"], part.inputs[0])

    def math(kind, a, b_):
        q = n.new("ShaderNodeMath")
        q.operation = kind
        for i, v in enumerate((a, b_)):
            if isinstance(v, (int, float)):
                q.inputs[i].default_value = v
            elif v is not None:
                l.new(v, q.inputs[i])
        return q.outputs[0]

    # two plies wound around each other
    ply = math(
        "SINE",
        math(
            "MULTIPLY",
            math("ADD", math("MULTIPLY", part.outputs[0], 3.6), math("MULTIPLY", part.outputs[1], 2.0)),
            2 * np.pi,
        ),
        None,
    )
    fiber = n.new("ShaderNodeTexNoise")
    fiber.inputs["Scale"].default_value = 1
    fiber.inputs["Detail"].default_value = 3
    stretch = n.new("ShaderNodeMapping")
    stretch.inputs["Scale"].default_value = (9, 26, 40)
    l.new(at.outputs["Vector"], stretch.inputs[0])
    l.new(stretch.outputs[0], fiber.inputs["Vector"])
    bump = n.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.9
    bump.inputs["Distance"].default_value = 0.022
    l.new(math("ADD", math("MULTIPLY", ply, 0.6), math("MULTIPLY", fiber.outputs[0], 1.0)), bump.inputs["Height"])
    l.new(bump.outputs[0], b.inputs["Normal"])
    # flecks of lighter wool
    fleck = n.new("ShaderNodeTexNoise")
    fleck.inputs["Scale"].default_value = 1
    fleck.inputs["Detail"].default_value = 2
    wide = n.new("ShaderNodeMapping")
    wide.inputs["Scale"].default_value = (1.7, 1.2, 60)
    l.new(at.outputs["Vector"], wide.inputs[0])
    l.new(wide.outputs[0], fleck.inputs["Vector"])
    ramp = n.new("ShaderNodeValToRGB")
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.36, (0.018, 0.062, 0.078, 1)
    e[1].position, e[1].color = 0.70, (0.10, 0.20, 0.22, 1)
    mid = e.new(0.54)
    mid.color = (0.032, 0.098, 0.118, 1)
    l.new(fleck.outputs[0], ramp.inputs[0])
    l.new(ramp.outputs[0], b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.92
    b.inputs["Specular IOR Level"].default_value = 0.12
    b.inputs["Sheen Weight"].default_value = 0.35
    b.inputs["Sheen Roughness"].default_value = 0.45
    b.inputs["Sheen Tint"].default_value = (0.65, 0.80, 0.85, 1)
    return m


p, f, uv = ropes(lines, RADIUS)
o = stage.mesh("sock", p, f, wool())
a = o.data.attributes.new("yarn", "FLOAT_VECTOR", "POINT")
a.data.foreach_set("vector", uv.astype(np.float32).ravel())
# a dark tube inside, so that no light comes through between the loops
turn, up = np.linspace(-np.pi, np.pi, 90), np.linspace(LOW - 1, HIGH + 1, 60)
A, U = np.meshgrid(turn, up)
i, j = np.meshgrid(np.arange(59), np.arange(89), indexing="ij")
inner = np.stack([i * 90 + j, i * 90 + j + 1, (i + 1) * 90 + j + 1, (i + 1) * 90 + j], -1).reshape(-1, 4)
stage.mesh(
    "lining", leg(A, U, -0.04).reshape(-1, 3), inner, stage.material("lining", (0.012, 0.03, 0.036), 0.95, spec=0.05)
)

# loose fibers of the wool
flat = np.concatenate(lines)
fuzz = []
pick = rng.integers(0, len(flat), 60000)
for q in flat[pick]:
    away = unit([q[0], q[1], 0])
    fuzz.append(
        bend(
            q + away * 0.03,
            away * rng.uniform(0.3, 1.1) + rng.normal(0, 0.75, 3),
            rng.uniform(0.06, 0.26),
            rng.uniform(-0.5, 0.2),
            5,
            down=unit(rng.normal(0, 1, 3)),
        )
    )
stage.hairs("fuzz", fuzz, 0.0011, 0.0005, stage.material("fuzz", (0.16, 0.30, 0.33), 0.6, thin=0.5))


# ---------- the boot: a padded collar, leather below it, the tongue, and laces
def loop(a, h, out):
    """A line around the leg at the height h(a), out from it."""
    return leg(a, h, out)


brown, tan = (0.17, 0.085, 0.040), (0.30, 0.165, 0.080)
leather = stage.material("leather", brown, 0.55, (0.10, 0.048, 0.024), 2.2, bump=0.55, spec=0.45)
padding = stage.material("padding", tan, 0.65, (0.21, 0.11, 0.055), 3.0, bump=0.5, spec=0.35)
thread = stage.material("thread", (0.74, 0.60, 0.38), 0.6)
steel = stage.material("steel", (0.30, 0.27, 0.22), 0.35, spec=0.9)
steel.node_tree.nodes["Principled BSDF"].inputs["Metallic"].default_value = 0.9
cord = stage.material("cord", (0.66, 0.42, 0.16), 0.7, (0.18, 0.10, 0.05), 5.0, bump=0.4)
FRONT = -1.42  # where the laces are: at the left edge, because the leg is seen from the side


def rim(a):  # the upper edge of the boot: low in front of the laces, high at the back
    return -0.15 + 0.35 * np.cos(a - FRONT - np.pi) + 0.10 * np.sin(2 * a)


# the collar goes around from one side of the laces to the other
around = np.linspace(FRONT + 0.42, FRONT + 2 * np.pi - 0.42, 170)
sec = np.linspace(0, 2 * np.pi, 26, endpoint=False)
collar = []
for q in around:
    puff = 1 + 0.05 * np.sin(q * 9)
    end = min(1.0, (min(q - around[0], around[-1] - q) / 0.10 + 0.25))
    for v in sec:
        out = 0.36 + 0.34 * puff * end * np.sign(np.cos(v)) * abs(np.cos(v)) ** 0.8
        h = rim(q) - 0.62 + 0.72 * puff * end * np.sign(np.sin(v)) * abs(np.sin(v)) ** 0.8
        collar.append(leg(q, h, out))
collar = np.array(collar)
m, k = len(around), len(sec)
i, j = np.meshgrid(np.arange(m - 1), np.arange(k), indexing="ij")
tubes = np.stack([i * k + j, i * k + (j + 1) % k, (i + 1) * k + (j + 1) % k, (i + 1) * k + j], -1).reshape(-1, 4)
stage.mesh("collar", collar, tubes, padding)
# the shaft of leather under the collar
rows = np.linspace(0, 1, 14)
shaft = np.array(
    [[leg(q, rim(q) - 1.02 - 3.4 * w, 0.40 + 0.42 * w**0.7 + 0.12 * np.sin(np.pi * w)) for w in rows] for q in around]
).reshape(-1, 3)
i, j = np.meshgrid(np.arange(m - 1), np.arange(13), indexing="ij")
sheet = np.stack([i * 14 + j, i * 14 + j + 1, (i + 1) * 14 + j + 1, (i + 1) * 14 + j], -1).reshape(-1, 4)
stage.mesh("shaft", shaft, sheet, leather)
# stitches along the seam
stitches = []
for d in (1.13, 1.27):
    for q in np.arange(around[4], around[-4], 0.052):
        w = np.linspace(0, 0.034, 5)
        stitches.append(
            tube(leg(q + w, rim(q) - d, 0.475 + 0.03 * np.sin(np.linspace(0, np.pi, 5)) + 0.20 * (d - 1.13)), 0.018, 6)
        )
stage.mesh("stitches", *join(stitches), thread)
# the tongue stands a little higher than the collar
w, h = np.meshgrid(np.linspace(-0.40, 0.40, 40), np.linspace(-4.2, 0.72, 40))
edge = np.sqrt(1 - 0.72 * np.clip((h - 0.0) / 0.72, 0, 1) ** 3)
lift = 0.20 + 0.20 * np.cos(w / 0.40 * np.pi / 2) + 0.14 * np.clip(h / 0.72, 0, 1)
tongue = leg(FRONT + w * edge, h, lift).reshape(-1, 3)
i, j = np.meshgrid(np.arange(39), np.arange(39), indexing="ij")
quad = np.stack([i * 40 + j, i * 40 + j + 1, (i + 1) * 40 + j + 1, (i + 1) * 40 + j], -1).reshape(-1, 4)
o = stage.mesh("tongue", tongue, quad, padding)
o.modifiers.new("thick", "SOLIDIFY").thickness = 0.24
# hooks and laces
hooks, laces = [], []
spots = {}
for n_, d in enumerate((0.95, 2.05, 3.15)):
    for way in (-1, 1):
        q = FRONT + way * (0.50 + 0.02 * n_)
        h = rim(FRONT + np.pi * 0) - d + 0.35
        base = leg(q, h, 0.62)
        spots[n_, way] = leg(q, h, 0.80)
        t = np.linspace(-1.2, 1.9, 12)
        bow = np.array(
            [
                leg(
                    q + way * 0.02 + way * 0.030 * np.cos(v),
                    h + 0.13 * np.sin(v),
                    0.62 + 0.20 * (1 - np.cos(min(v + 1.2, np.pi))),
                )
                for v in t
            ]
        )
        hooks.append(tube(bow, 0.052, 8))
        disk = tube(np.array([leg(q + way * 0.06, h, 0.50), leg(q + way * 0.06, h, 0.60)]), 0.17, 18)
        hooks.append(disk)
stage.mesh("hooks", *join(hooks), steel)
for a_, b_ in (((0, -1), (1, 1)), ((0, 1), (1, -1)), ((1, -1), (2, 1)), ((1, 1), (2, -1)), ((0, -1), (0, 1))):
    p0, p1 = spots[a_], spots[b_]
    t = np.linspace(0, 1, 30)[:, None]
    mid = p0 + (p1 - p0) * t
    away = unit(mid * [1, 1, 0])
    laces.append(tube(mid + away * (0.30 * np.sin(np.pi * t) + (0.10 if a_[1] == 1 else 0)), 0.095, 10, flat=0.8))
stage.mesh("laces", *join(laces), cord)

# ---------- the seeds. Each one: angle on the leg, height, direction on the cloth (0 up, 90 right), how far it leans out
# (degrees), and size. First the nine with a name, each in a free place
HERO = {
    "salsify": (-0.80, 3.2, -46, 50, 0.95),
    "bullthistle": (0.98, 4.7, 58, 32, 1.0),
    "cheatgrass": (-0.10, 5.25, 26, 12, 1.05),
    "wallbarley": (-0.44, 2.55, -7, 13, 0.92),
    "filaree": (0.40, 3.75, 10, 18, 1.0),
    "hedgeparsley": (0.09, 2.75, 30, 20, 1.15),
    "burclover": (-0.17, 1.15, 20, 30, 1.08),
    "starthistle": (0.56, 1.95, 20, 32, 1.2),
}
DEEP = {
    "salsify": 0.10,
    "bullthistle": 0.02,
    "wallbarley": 0.0,
    "hedgeparsley": 0.12,
    "burclover": 0.22,
    "starthistle": 0.08,
}
REACH = {
    "salsify": 2.6,
    "bullthistle": 1.6,
    "cheatgrass": 2.3,
    "wallbarley": 3.6,
    "filaree": 1.9,
    "hedgeparsley": 0.3,
    "burclover": 0.35,
    "starthistle": 0.4,
}
places = [(kind, *spot) for kind, spot in HERO.items()]


def path(kind, a, h, way, size):
    """Points along a seed, on the unrolled cloth, in centimeters."""
    w = np.radians(way)
    k = np.linspace(0, 1, 7)[:, None]
    return np.array([a * 4.6, h]) + k * REACH[kind] * size * np.array([np.sin(w), np.cos(w)])


taken = [path(*q[:4], q[5]) for q in places]
taken[4] = np.vstack([taken[4], [[0.40 * 4.6 + 0.5 * i, 5.7] for i in range(5)]])  # the long arm of the filaree
# then many more, wherever there is room between them
MORE = {"cheatgrass": 34, "hedgeparsley": 17, "starthistle": 13, "filaree": 4, "wallbarley": 3, "burclover": 4}
ROOM = {
    "cheatgrass": 0.40,
    "hedgeparsley": 0.42,
    "starthistle": 0.48,
    "filaree": 0.62,
    "wallbarley": 0.6,
    "burclover": 0.62,
}
for kind in ("wallbarley", "filaree", "burclover", "cheatgrass", "hedgeparsley", "starthistle"):
    left, tries = MORE[kind], 0
    while left and tries < 4000:
        tries += 1
        a = rng.uniform(-1.30, 1.30)
        h = rng.uniform(0.35, 9.4)
        way = rng.normal(8, 34) if kind in ("cheatgrass", "wallbarley") else rng.uniform(-180, 180)
        size = rng.uniform(0.86, 1.06)
        q = path(kind, a, h, way, size)
        near = min(np.linalg.norm(q[:, None] - r[None], axis=2).min() for r in taken)
        if near < ROOM[kind]:
            continue
        places.append(
            (
                kind,
                a,
                h,
                way,
                rng.uniform(10, 24) if kind in ("cheatgrass", "wallbarley") else rng.uniform(16, 34),
                size,
            )
        )
        taken.append(q)
        left -= 1

seeds, named = [], {}
for n_, (kind, a, h, way, lean, size) in enumerate(places):
    d = 1e-3
    at = leg(a, h, 0.10 + DEEP.get(kind, -0.03))
    right, high = unit(leg(a + d, h, 0) - leg(a - d, h, 0)), unit(leg(a, h + d, 0) - leg(a, h - d, 0))
    out = unit(np.cross(right, high))
    if out @ unit([at[0], at[1], 0]) < 0:
        out = -out
    w, q = np.radians(way), np.radians(lean)
    y = unit((high * np.cos(w) + right * np.sin(w)) * np.cos(q) + out * np.sin(q))
    z = unit(out - y * (out @ y))
    if kind == "burclover":
        z = unit(out + 0.5 * right)
        y = unit(high - z * (high @ z))
    basis = np.array([np.cross(y, z), y, z])
    parts = SEEDS[kind](np.random.default_rng(100 + n_ * 8))
    shift = {"bullthistle": 0.42, "salsify": 2.6, "starthistle": 0.2}.get(
        kind, 0
    ) * size  # these hang on by the seed below the plume
    seeds.append((parts, basis, at + y * shift, size))
    if n_ < len(HERO):
        middle = {"salsify": 2.6, "bullthistle": 1.5, "cheatgrass": 0.9, "wallbarley": 1.0, "filaree": 1.0}.get(
            kind, 0.05
        )
        named[kind] = at + y * middle * size
# mullein seeds like dust, on the collar of the boot and in the wool above it
for n_ in range(330):
    a = rng.normal(0.10, 0.34)
    low = rng.random() < 0.72
    h = rim(a) - rng.uniform(0.02, 0.75) if low else rim(a) + abs(rng.normal(0, 0.8)) + 0.15
    out = 0.36 + 0.34 * np.sqrt(max(0.02, 1 - ((h - rim(a) + 0.62) / 0.72) ** 2)) ** 0.8 if low else 0.12
    d = unit(rng.normal(0, 1, 3))
    u = unit(np.cross(d, [0.3, 0.2, 1]))
    at = leg(a, h, out + 0.012)
    seeds.append((SEEDS["mullein"](rng), np.array([np.cross(d, u), d, u]), at, rng.uniform(0.95, 1.25)))
named["mullein"] = leg(0.12, rim(0.12) - 0.42, 0.70)
stage.put(seeds, mats)

# ---------- light and air: a low sun behind the leg, the sky in front, and dry grass far behind, out of focus
FAR = 62.0
AIM = np.array([-3.7, 0.0, 3.35])
CAM = AIM + [0.0, -FAR, 3.4]


def backdrop():
    """Dry grass and forest edge, as a camera sees them when it looks at something near: only soft disks of light."""
    w, h = 1488, 480
    r = np.random.default_rng(5)
    y = np.linspace(1, 0, h)[:, None]
    base = np.zeros((h, w, 3))
    for at, c in (
        (0.0, (0.115, 0.075, 0.040)),
        (0.30, (0.20, 0.135, 0.060)),
        (0.52, (0.23, 0.17, 0.070)),
        (0.70, (0.085, 0.095, 0.045)),
        (1.0, (0.030, 0.050, 0.036)),
    ):
        base += np.exp(-((y - at) ** 2) / 0.022)[..., None] * np.array(c)
    X, Y = np.meshgrid(np.arange(w), np.arange(h))
    for _ in range(560):
        cx, cy, size = r.uniform(0, w), r.uniform(0, h), r.uniform(12, 40)
        up = 1 - cy / h
        c = np.array([0.42, 0.30, 0.11]) if up < 0.6 else np.array([0.20, 0.24, 0.10])
        if r.random() < 0.12:
            c = np.array([0.75, 0.62, 0.34])
        d = np.hypot(X - cx, Y - cy)
        base += (np.clip((size - d) / 3, 0, 1) * (0.72 + 0.28 * np.clip(d / size, 0, 1) ** 4) * r.uniform(0.03, 0.16))[
            ..., None
        ] * c
    base *= (0.34 + 0.80 * np.clip((X / w - 0.12) / 0.62, 0, 1) ** 1.3)[
        ..., None
    ]  # darker on the left, where the words stand
    img = bpy.data.images.new("backdrop", w, h, float_buffer=True)
    img.pixels.foreach_set(np.dstack([base[::-1], np.ones((h, w))]).astype(np.float32).ravel())
    m = bpy.data.materials.new("backdrop")
    if hasattr(m, "use_nodes"):
        m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    tex, glow, out, uv = (
        n.new("ShaderNodeTexImage"),
        n.new("ShaderNodeEmission"),
        n.new("ShaderNodeOutputMaterial"),
        n.new("ShaderNodeTexCoord"),
    )
    tex.image = img
    l.new(uv.outputs["Window"], tex.inputs[0])
    l.new(tex.outputs[0], glow.inputs[0])
    glow.inputs[1].default_value = 1.0
    l.new(glow.outputs[0], out.inputs[0])
    m.cycles.emission_sampling = "NONE"
    p = np.array([[-300, 260, -200], [300, 260, -200], [300, 260, 200], [-300, 260, 200]], float)
    o = stage.mesh("backdrop", p, np.array([[0, 1, 2, 3]]), m, smooth=False)
    o.visible_diffuse = o.visible_glossy = o.visible_shadow = False


backdrop()
w = bpy.data.worlds.new("w")
s.world = w
if hasattr(w, "use_nodes"):
    w.use_nodes = True
back = next(q for q in w.node_tree.nodes if q.type == "BACKGROUND")
back.inputs[0].default_value = (0.36, 0.46, 0.60, 1)
back.inputs[1].default_value = 0.42
stage.lamp("SUN", (34, 22, 24), (0, 0, 4), 11, (1.0, 0.78, 0.50), angle=0.03)
stage.lamp("AREA", (-26, -34, 24), (0, 0, 5), 11500, (1.0, 0.96, 0.90), 14)
stage.lamp("AREA", (-30, 26, 14), (-6, 0, 5), 9000, (1.0, 0.86, 0.64), 9)  # makes the parachute glow
stage.lamp("AREA", (30, -12, 12), (0, 0, 4), 9500, (1.0, 0.84, 0.62), 10)

cam = stage.look(CAM, AIM, 36 * FAR / WIDE, focus=FAR - 4.2, stop=5.6 * 1.3)
s.view_settings.exposure = 0.35
s.render.filepath = str(OUT)
bpy.context.view_layer.update()
at = {}
for k, v in named.items():
    q = world_to_camera_view(s, cam, Vector(v))
    at[k] = [round(q.x, 4), round(1 - q.y, 4)]
OUT.with_suffix(".json").write_text(json.dumps({"at": at, "cm": round(1 / WIDE, 5)}))
bpy.ops.render.render(write_still=True)
