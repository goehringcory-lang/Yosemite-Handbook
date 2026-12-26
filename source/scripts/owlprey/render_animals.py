"""Animals of the meadow, made in Blender: body from soft shapes, fur from single hairs. Gopher, vole, deer mouse, and
shrew are the owl's prey. Weasel, skunk, gray fox, and chipmunk are the other visitors to the cameras.

  pip install bpy numpy scipy scikit-image pillow
  python3 render_animals.py OUTPUT_FOLDER [name …] [--size 900] [--samples 96]

Each animal comes out as a PNG with a clear background, seen from the side, 1 centimeter of the animal as many pixels as
SCALE says. So the pictures of the four prey animals share one scale. The other four have scales of their own ("unit" in
centimeters). Body measures: Grinnell and Storer 1924, “Animal Life in the Yosemite”.
Lengths are in centimeters. The animal looks to the right (+x), z is up, y points away from the camera.
"""

import math
import sys
from pathlib import Path

import bpy
import numpy as np
from scipy.spatial import cKDTree
from skimage import measure

SCALE = 64  # pixels per centimeter


# ---------- soft shapes: how far a point is from them, negative inside
def ball(p, at, r):
    q = p - np.array(at, "f4")
    r = np.array(r if np.ndim(r) else (r, r, r), "f4")
    a = np.sqrt(((q / r) ** 2).sum(-1)) + 1e-6
    b = np.sqrt(((q / r**2) ** 2).sum(-1)) + 1e-6
    return a * (a - 1) / b


def limb(p, a, b, ra, rb):
    a, b = np.array(a, "f4"), np.array(b, "f4")
    ab = b - a
    t = np.clip(((p - a) @ ab) / (ab @ ab), 0, 1)
    return np.sqrt(((p - a - t[..., None] * ab) ** 2).sum(-1)) - (ra + (rb - ra) * t)


def join(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


class Body:
    """parts: (kind, soft edge, numbers…). A part whose y is not 0 stands on both sides, unless its kind ends with 1."""

    def __init__(self, parts):
        self.parts = parts

    def __call__(self, p):
        both = p.copy()
        both[..., 1] = np.abs(both[..., 1])
        d = None
        for kind, k, *a in self.parts:
            q = both if a[0][1] and not kind.endswith("1") else p
            v = ball(q, *a) if kind.startswith("ball") else limb(q, *a)
            d = v if d is None else join(d, v, k)
        return d

    def normal(self, p, e=0.03):
        g = np.stack([self(p + np.eye(3, dtype="f4")[i] * e) - self(p - np.eye(3, dtype="f4")[i] * e) for i in range(3)], -1)
        return g / (np.linalg.norm(g, axis=-1, keepdims=True) + 1e-9)

    def mesh(self, low, high, step):
        axes = [np.arange(a, b, step, "f4") for a, b in zip(low, high)]
        grid = np.stack(np.meshgrid(*axes, indexing="ij"), -1)
        v, f, *_ = measure.marching_cubes(self(grid), 0, spacing=(step,) * 3)
        return v.astype("f4") + np.array(low, "f4"), f[:, ::-1]


# ---------- Blender helpers
def material(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n = m.node_tree
    n.nodes.clear()
    out = n.nodes.new("ShaderNodeOutputMaterial")
    n.links.new(build(n).outputs[0], out.inputs[0])
    return m


def plain(name, color, rough=0.5, coat=0.0, skin=0.0):
    def build(n):
        b = n.nodes.new("ShaderNodeBsdfPrincipled")
        b.inputs["Base Color"].default_value = (*color, 1)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Coat Weight"].default_value = coat
        b.inputs["Coat Roughness"].default_value = 0.03
        b.inputs["Subsurface Weight"].default_value = skin
        b.inputs["Subsurface Radius"].default_value = (0.3, 0.12, 0.08)
        return b

    return material(name, build)


def solid(name, v, f, mat, smooth=True):
    me = bpy.data.meshes.new(name)
    me.from_pydata(v.tolist(), [], f.tolist())
    me.polygons.foreach_set("use_smooth", np.full(len(f), smooth))
    ob = bpy.data.objects.new(name, me)
    me.materials.append(mat)
    bpy.context.collection.objects.link(ob)
    return ob


def sphere(at, r, mat, squash=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=at)
    ob = bpy.context.object
    ob.scale = squash
    bpy.ops.object.shade_smooth()
    ob.data.materials.append(mat)
    return ob


def strands(name, points, radius, tint, mat):
    """points: hairs × points × 3. radius: hairs × points. tint: hairs × 3, the color of the hair's outer part"""
    n, k, _ = points.shape
    cu = bpy.data.hair_curves.new(name)
    cu.add_curves([k] * n)
    cu.attributes["position"].data.foreach_set("vector", points.astype("f4").ravel())
    rad = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT")
    rad.data.foreach_set("value", radius.astype("f4").ravel())
    col = cu.attributes.new("tint", "FLOAT_COLOR", "CURVE")
    col.data.foreach_set("color", np.c_[tint, np.ones(n)].astype("f4").ravel())
    ob = bpy.data.objects.new(name, cu)
    cu.materials.append(mat)
    bpy.context.collection.objects.link(ob)
    return ob


def fur_material(name, root, rough=0.38, tip_from=0.45):
    """Each hair is dark at the root and takes its own color toward the tip, as the coats of wild mice do."""

    def build(n):
        info = n.nodes.new("ShaderNodeHairInfo")
        own = n.nodes.new("ShaderNodeAttribute")
        own.attribute_name = "tint"
        ramp = n.nodes.new("ShaderNodeMapRange")
        ramp.inputs["From Min"].default_value = tip_from - 0.25
        ramp.inputs["From Max"].default_value = tip_from + 0.2
        n.links.new(info.outputs["Intercept"], ramp.inputs["Value"])
        mix = n.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.inputs[6].default_value = (*root, 1)
        n.links.new(ramp.outputs[0], mix.inputs[0])
        n.links.new(own.outputs["Color"], mix.inputs[7])
        hair = n.nodes.new("ShaderNodeBsdfHairPrincipled")
        hair.parametrization = "COLOR"
        hair.inputs["Roughness"].default_value = rough
        hair.inputs["Radial Roughness"].default_value = 0.45
        hair.inputs["Coat"].default_value = 0.0
        hair.inputs["Random Roughness"].default_value = 0.2
        n.links.new(mix.outputs[2], hair.inputs["Color"])
        return hair

    return material(name, build)


def noise(p, size, seed):
    """soft random directions that change slowly over the body"""
    r = np.random.default_rng(seed)
    out = np.zeros_like(p)
    for _ in range(8):
        w = r.normal(size=3) / size
        out += np.sin(p @ w.astype("f4") + r.uniform(0, 7))[:, None] * r.normal(size=3)
    return out / 4


def smooth(a, b, v):
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def coat(body, v, f, n, look, seed=1):
    """n hairs. look(p) gives for each root: length, how flat (0 to 1), direction of the stroke, color, thickness, chance"""
    r = np.random.default_rng(seed)
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    area = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    pick = r.choice(len(f), int(n * 1.6), p=area / area.sum())
    s, t = r.random((2, len(pick), 1)).astype("f4")
    over = (s + t) > 1
    s, t = np.where(over, 1 - s, s), np.where(over, 1 - t, t)
    p = (a[pick] + s * (b[pick] - a[pick]) + t * (c[pick] - a[pick])).astype("f4")
    length, flat, stroke, tint, thick, chance = look(p, r)
    keep = np.flatnonzero(r.random(len(p)) < chance)[:n]
    p, length, flat, stroke, tint, thick = (q[keep] for q in (p, length, flat, stroke, tint, thick))
    nor = body.normal(p)
    along = stroke + noise(p, 1.1, seed + 5) * 0.28 + noise(p, 0.35, seed + 9) * 0.16
    along -= (along * nor).sum(1, keepdims=True) * nor
    along /= np.linalg.norm(along, axis=1, keepdims=True) + 1e-6
    along += r.normal(size=p.shape) * 0.16
    length = length * r.uniform(0.7, 1.12, len(p))
    first = nor * (1.15 - flat)[:, None] + along * flat[:, None]
    first /= np.linalg.norm(first, axis=1, keepdims=True)
    last = nor * (0.55 * (1 - flat))[:, None] + along + np.array([0, 0, -0.16])
    last /= np.linalg.norm(last, axis=1, keepdims=True)
    k = 6
    u = np.linspace(0, 1, k)[None, :, None]
    pts = p[:, None] + length[:, None, None] * (first[:, None] * (u - u * u / 2) + last[:, None] * (u * u / 2)) * 1.02
    # hairs stand in small tufts
    lead = r.choice(len(p), max(1, len(p) // 34), replace=False)
    _, near = cKDTree(p[lead]).query(p)
    head = lead[near]
    pull = (u**1.6) * 0.42 * r.uniform(0.5, 1, (len(p), 1, 1))
    shift = pts[head] - p[head][:, None] + p[head][:, None]
    pts = pts + (shift - pts) * pull * np.minimum(1, length / (length[head] + 1e-6))[:, None, None]
    taper = np.array([0.9, 1.0, 1.0, 0.86, 0.6, 0.15])
    return pts, thick[:, None] * taper[None], tint


def whiskers(at, sides, n, length, seed, color=(0.16, 0.13, 0.11)):
    r = np.random.default_rng(seed)
    pts, rad = [], []
    for side in sides:
        for i in range(n):
            start = np.array(at) * (1, side, 1) + r.normal(size=3) * (0.14, 0.03, 0.1)
            go = np.array([r.uniform(-0.55, 0.35), side * r.uniform(0.7, 1.1), r.uniform(-0.25, 0.5)])
            go /= np.linalg.norm(go)
            u = np.linspace(0, 1, 9)[:, None]
            reach = length * r.uniform(0.55, 1.05)
            pts.append(start + reach * (go * u + np.array([-0.32, 0, -0.16]) * u**2))
            rad.append(np.linspace(0.011, 0.002, 9))
    return np.array(pts), np.array(rad), np.tile(color, (len(pts), 1))


# ---------- the animals
def comb(p, nose, z_drop=0.22):
    """the stroke of the fur: away from the nose on the head, then along the back to the tail and a little down"""
    away = p - np.array(nose, "f4")
    away /= np.linalg.norm(away, axis=1, keepdims=True) + 1e-6
    back = np.tile(np.array([-1, 0, 0], "f4"), (len(p), 1))
    back[:, 2] = -z_drop
    back[:, 1] = 0
    w = smooth(nose[0] - 3.4, nose[0] - 1.4, p[:, 0])[:, None]
    return away * w + back * (1 - w)


def clear_of(p, spots):
    """0 at an eye or an ear hole, 1 away from it"""
    k = np.ones(len(p))
    for at, inner, outer in spots:
        for side in (1, -1):
            d = np.linalg.norm(p - np.array(at) * (1, side, 1), axis=1)
            k *= smooth(inner, outer, d)
    return k


def shades(p, r, back, side, belly, low, high, spread=0.24):
    """from the color of the belly to that of the back, no two hairs quite alike"""
    h = smooth(low, high, p[:, 2] + 0.25 * noise(p, 1.4, 3)[:, 2])[:, None]
    c = np.where(h < 0.5, np.array(belly) + (np.array(side) - belly) * h * 2, np.array(side) + (np.array(back) - side) * (h * 2 - 1))
    return np.clip(c * np.exp(r.normal(0, spread, (len(p), 1))) * np.exp(r.normal(0, 0.05, (len(p), 3))), 0.004, 0.95)


def vole():
    """montane vole: blunt head, ears almost lost in the fur, short legs, short tail"""
    body = Body(
        [
            ("ball", 0, (-0.7, 0, 2.75), (3.5, 2.25, 2.35)),
            ("ball", 0.8, (-2.5, 0, 2.6), (2.3, 2.15, 2.35)),
            ("ball", 0.8, (1.6, 0, 2.7), (2.4, 2.05, 2.15)),
            ("ball", 1.0, (3.9, 0, 2.8), (1.9, 1.65, 1.65)),
            ("ball", 0.5, (4.45, 0.8, 2.35), (1.0, 0.8, 0.95)),
            ("ball", 0.6, (5.3, 0, 2.4), (1.0, 0.88, 0.9)),
            ("ball", 0.3, (5.95, 0, 2.36), (0.45, 0.45, 0.5)),
            ("limb", 0.5, (2.5, 1.25, 1.9), (2.95, 1.3, 0.6), 0.62, 0.33),
            ("ball", 0.6, (-2.0, 1.65, 1.6), (1.5, 0.8, 1.35)),
            ("limb", 0.35, (-2.3, 1.7, 0.85), (-2.4, 1.75, 0.5), 0.5, 0.3),
        ]
    )
    nose, eye = (6.35, 0, 2.48), (4.98, 1.22, 3.16)

    def look(p, r):
        face = smooth(3.0, 5.4, p[:, 0])
        low = smooth(1.4, 0.7, p[:, 2])
        length = (1.0 - 0.62 * face) * (1 - 0.8 * low) * (0.35 + 0.65 * clear_of(p, [(eye, 0.2, 0.7)]))
        length = np.where(p[:, 0] > 5.75, length * 0.6, length)
        tint = shades(p, r, (0.075, 0.042, 0.022), (0.125, 0.075, 0.041), (0.2, 0.17, 0.14), 0.9, 4.2)
        dark = r.random(len(p)) < 0.24  # dark guard hairs
        tint[dark] *= 0.3
        length[dark] *= 1.16
        thick = np.where(dark, 0.0095, 0.0085) * (1 - 0.25 * face)
        chance = clear_of(p, [(eye, 0.17, 0.25), ((6.36, 0, 2.55), 0.16, 0.3)])
        return length, 0.8 + 0.1 * face, comb(p, nose), tint, thick, chance

    return dict(
        body=body, low=(-5.6, -3.2, -0.3), high=(7.0, 3.2, 5.9), look=look, hairs=230000, root=(0.014, 0.013, 0.014),
        eye=(eye, 0.24), ear=((3.0, 1.4, 3.8), 0.74, (0.085, 0.052, 0.036), 0.2), ear_turn=34,
        nose=((6.34, 0, 2.55), (0.15, 0.2, 0.14), (0.07, 0.035, 0.03)),
        tail=[(-4.3, 0.1, 1.7), (-5.8, -0.2, 0.95), (-7.2, -0.55, 0.45), (-8.6, -0.3, 0.36)], tail_r=(0.22, 0.09), tail_len=0.17,
        tail_c=((0.045, 0.03, 0.02), (0.14, 0.115, 0.09)),
        feet=[((2.95, 1.32, 0.42), 1.0, 0.19, 0.75), ((-2.3, 1.78, 0.3), 1.85, 0.23, 0.8)], skin=(0.13, 0.095, 0.085), claw=0.2,
        whisk=((5.85, 0.6, 2.4), 13, 2.3), width=(-9.1, 7.6), top=6.0,
    )


def gopher():
    """mountain pocket gopher: a tube of a body, small eyes and ears, digging claws, teeth outside the lips"""
    body = Body(
        [
            ("ball", 0, (-0.9, 0, 2.7), (3.9, 2.4, 2.45)),
            ("ball", 0.8, (-3.5, 0, 2.5), (2.4, 2.25, 2.3)),
            ("ball", 0.9, (2.2, 0, 2.85), (2.9, 2.4, 2.45)),
            ("ball", 1.2, (5.0, 0, 3.05), (2.2, 2.05, 1.95)),
            ("ball", 0.6, (5.5, 1.05, 2.55), (1.35, 0.95, 1.05)),
            ("ball", 0.6, (6.6, 0, 2.95), (1.05, 1.08, 0.92)),
            ("ball", 0.3, (7.35, 0, 3.05), (0.45, 0.5, 0.45)),
            ("ball", 0.4, (6.42, 0, 2.08), (0.82, 0.7, 0.5)),
            ("limb", 0.7, (3.0, 1.5, 2.0), (3.9, 1.65, 0.75), 0.95, 0.52),
            ("ball", 0.6, (-3.0, 1.7, 1.45), (1.5, 0.8, 1.25)),
            ("limb", 0.35, (-3.3, 1.75, 0.8), (-3.4, 1.8, 0.45), 0.5, 0.3),
        ]
    )
    nose, eye = (7.75, 0, 3.12), (6.0, 1.52, 3.72)

    def look(p, r):
        face = smooth(4.2, 6.9, p[:, 0])
        low = smooth(1.35, 0.7, p[:, 2])
        length = (0.78 - 0.42 * face) * (1 - 0.75 * low) * (0.4 + 0.6 * clear_of(p, [(eye, 0.15, 0.55)]))
        length = np.where(p[:, 0] > 7.1, length * 0.5, length)
        tint = shades(p, r, (0.15, 0.068, 0.028), (0.22, 0.11, 0.048), (0.33, 0.225, 0.13), 0.6, 4.3, 0.2)
        behind = clear_of(p, [((4.35, 1.75, 4.05), 0.35, 0.95)])[:, None]  # the dark patch behind the ear
        tint = tint * (0.25 + 0.75 * behind)
        dark = r.random(len(p)) < 0.12
        tint[dark] *= 0.4
        thick = np.full(len(p), 0.0082) * (1 - 0.2 * face)
        mouth = (p[:, 0] > 7.0) & (p[:, 2] < 2.6) & (np.abs(p[:, 1]) < 0.36)
        chance = clear_of(p, [(eye, 0.14, 0.2), ((7.76, 0, 3.16), 0.18, 0.34)]) * np.where(mouth, 0.0, 1.0)
        return length, 0.84 + 0.08 * face, comb(p, nose), tint, thick, chance

    def teeth(skin, claws, fur):
        enamel = plain("enamel", (0.72, 0.36, 0.07), 0.22, 0.6)
        for side in (1, -1):
            y = 0.17 * side
            v, f, *_ = curve_tube([(6.95, y, 2.72), (7.34, y, 2.52), (7.4, y, 2.04)], 0.17, 0.14, 12, 20)
            solid("tooth", v, f, enamel)
            v, f, *_ = curve_tube([(6.7, y * 0.85, 1.86), (7.08, y * 0.85, 1.84), (7.26, y * 0.85, 2.16)], 0.15, 0.13, 12, 20)
            solid("tooth", v, f, enamel)

    return dict(
        body=body, low=(-6.6, -3.4, -0.3), high=(8.3, 3.4, 6.1), look=look, hairs=260000, root=(0.022, 0.016, 0.014),
        eye=(eye, 0.2), ear=((4.72, 1.78, 4.02), 0.42, (0.09, 0.05, 0.035), 0.2), ear_turn=25,
        nose=((7.72, 0, 3.16), (0.16, 0.26, 0.17), (0.27, 0.12, 0.09)),
        tail=[(-5.4, 0.1, 1.75), (-7.2, -0.25, 0.95), (-9.2, -0.6, 0.5), (-11.4, -0.3, 0.4)], tail_r=(0.36, 0.17), tail_len=0.2, tail_hairs=3600,
        tail_c=((0.2, 0.12, 0.07), (0.36, 0.25, 0.17)),
        feet=[((3.95, 1.72, 0.55), 1.15, 0.27, 0.62), ((-3.3, 1.82, 0.32), 1.9, 0.25, 0.7)], skin=(0.36, 0.2, 0.16), claw=0.3, dig=0.95,
        claw_c=(0.45, 0.36, 0.26), whisk=((7.0, 0.8, 2.95), 11, 1.7), width=(-11.9, 8.6), top=6.1, extra=[teeth],
    )


def mouse():
    """deer mouse: big ears and eyes, white below, a tail of two colors"""
    body = Body(
        [
            ("ball", 0, (-0.3, 0, 1.95), (2.1, 1.35, 1.5)),
            ("ball", 0.5, (-1.7, 0, 1.85), (1.75, 1.35, 1.6)),
            ("ball", 0.5, (1.3, 0, 1.85), (1.5, 1.1, 1.25)),
            ("ball", 0.6, (2.95, 0, 2.3), (1.3, 0.98, 1.0)),
            ("ball", 0.4, (3.95, 0, 2.05), (0.85, 0.56, 0.58)),
            ("ball", 0.2, (4.55, 0, 2.0), (0.36, 0.3, 0.3)),
            ("limb", 0.35, (1.85, 0.72, 1.35), (2.2, 0.75, 0.45), 0.4, 0.2),
            ("ball", 0.4, (-1.35, 1.05, 1.1), (1.2, 0.55, 1.05)),
            ("limb", 0.25, (-1.9, 1.05, 0.6), (-2.0, 1.1, 0.36), 0.32, 0.18),
        ]
    )
    nose, eye = (4.88, 0, 2.05), (3.52, 0.78, 2.52)

    def look(p, r):
        face = smooth(2.2, 4.2, p[:, 0])
        low = smooth(1.0, 0.45, p[:, 2])
        length = (0.66 - 0.4 * face) * (1 - 0.75 * low) * (0.35 + 0.65 * clear_of(p, [(eye, 0.24, 0.6)]))
        length = np.where(p[:, 0] > 4.4, length * 0.6, length)
        line = 1.28 + 0.62 * smooth(1.6, 3.2, p[:, 0]) + 0.05 * noise(p, 0.7, 6)[:, 0]  # the edge between brown and white
        up = smooth(-0.16, 0.16, p[:, 2] - line)[:, None]
        brown = shades(p, r, (0.09, 0.052, 0.028), (0.2, 0.108, 0.05), (0.3, 0.17, 0.085), 1.2, 3.1)
        white = np.array((0.8, 0.76, 0.7)) * np.exp(r.normal(0, 0.08, (len(p), 1)))
        tint = white * (1 - up) + brown * up
        dark = (r.random(len(p)) < 0.2) & (up[:, 0] > 0.5)
        tint[dark] *= 0.3
        thick = np.full(len(p), 0.0066) * (1 - 0.2 * face)
        chance = clear_of(p, [(eye, 0.2, 0.27), ((4.88, 0, 2.1), 0.1, 0.2)])
        return length, 0.82 + 0.1 * face, comb(p, nose), np.clip(tint, 0.004, 0.95), thick, chance

    return dict(
        body=body, low=(-4.0, -2.2, -0.2), high=(5.3, 2.2, 4.2), step=0.05, look=look, hairs=200000, root=(0.03, 0.028, 0.03),
        eye=(eye, 0.27), ear=((2.45, 0.86, 3.0), 0.86, (0.2, 0.125, 0.1), 0.14), ear_turn=42,
        nose=((4.86, 0, 2.1), (0.1, 0.12, 0.09), (0.32, 0.13, 0.12)),
        tail=[(-3.15, 0.1, 1.15), (-4.6, -0.3, 0.55), (-6.6, -0.6, 0.4), (-8.4, -0.1, 0.75), (-9.7, 0.2, 1.35)], tail_r=(0.17, 0.07), tail_len=0.14,
        tail_c=((0.075, 0.045, 0.028), (0.8, 0.75, 0.68)),
        feet=[((2.2, 0.78, 0.3), 0.72, 0.13, 0.7), ((-1.9, 1.12, 0.24), 1.75, 0.16, 0.55)], skin=(0.62, 0.42, 0.37), claw=0.1,
        whisk=((4.35, 0.4, 2.02), 14, 2.3), width=(-10.1, 6.0), top=4.4,
    )


def shrew():
    """a shrew: a long nose, eyes like pinheads, velvet fur"""
    body = Body(
        [
            ("ball", 0, (-0.2, 0, 1.05), (1.6, 0.85, 0.9)),
            ("ball", 0.35, (-1.25, 0, 1.0), (1.2, 0.85, 0.9)),
            ("ball", 0.35, (0.95, 0, 1.0), (1.2, 0.72, 0.78)),
            ("ball", 0.4, (2.0, 0, 1.08), (0.95, 0.56, 0.58)),
            ("limb", 0.3, (2.4, 0, 1.05), (3.55, 0, 0.92), 0.42, 0.17),
            ("limb", 0.2, (1.25, 0.45, 0.7), (1.45, 0.5, 0.26), 0.22, 0.12),
            ("ball", 0.25, (-1.0, 0.62, 0.62), (0.62, 0.32, 0.5)),
            ("limb", 0.15, (-1.2, 0.66, 0.38), (-1.25, 0.68, 0.24), 0.18, 0.11),
        ]
    )
    nose, eye = (3.78, 0, 0.93), (2.62, 0.4, 1.26)

    def look(p, r):
        face = smooth(1.6, 3.2, p[:, 0])
        low = smooth(0.55, 0.25, p[:, 2])
        length = (0.4 - 0.22 * face) * (1 - 0.7 * low)
        length = np.where(p[:, 0] > 3.3, length * 0.6, length)
        tint = shades(p, r, (0.075, 0.05, 0.034), (0.115, 0.082, 0.058), (0.25, 0.22, 0.19), 0.4, 1.7, 0.18)
        thick = np.full(len(p), 0.0055) * (1 - 0.2 * face)
        chance = clear_of(p, [(eye, 0.05, 0.085), ((3.76, 0, 0.95), 0.07, 0.13)])
        return length, 0.86 + 0.06 * face, comb(p, nose, 0.14), tint, thick, chance

    return dict(
        body=body, low=(-2.8, -1.3, -0.1), high=(4.1, 1.3, 2.3), step=0.035, look=look, hairs=170000, root=(0.02, 0.018, 0.018),
        eye=(eye, 0.085), ear=((1.62, 0.52, 1.36), 0.27, (0.12, 0.08, 0.065), 0.3), ear_turn=35,
        nose=((3.7, 0, 0.95), (0.08, 0.085, 0.075), (0.2, 0.09, 0.08)),
        tail=[(-2.3, 0.05, 0.75), (-3.4, -0.25, 0.4), (-4.9, -0.5, 0.26), (-6.6, -0.15, 0.3)], tail_r=(0.12, 0.05), tail_len=0.13,
        tail_c=((0.05, 0.035, 0.025), (0.25, 0.2, 0.16)),
        feet=[((1.45, 0.52, 0.18), 0.45, 0.08, 0.7), ((-1.22, 0.69, 0.15), 0.95, 0.09, 0.55)], skin=(0.36, 0.22, 0.18), claw=0.09,
        whisk=((3.3, 0.16, 0.95), 16, 1.3), width=(-6.9, 4.7), top=2.7,
    )


def around(p, axis):
    """the angle from the ridge of the back, in degrees: 0 on top, 90 at the side, 180 below. axis: (x, height) of the middle"""
    x, z = np.array(axis, "f4").T
    return np.degrees(np.arctan2(np.abs(p[:, 1]), p[:, 2] - np.interp(p[:, 0], x, z)))


def mixed(r, n, colors, chances, spread=0.16):
    """a coat of single hairs in several colors"""
    return np.array(colors)[r.choice(len(colors), n, p=chances)] * np.exp(r.normal(0, spread, (n, 1)))


def weasel():
    """short-tailed weasel in its summer coat: brown above, white below, a black tip on the tail"""
    body = Body(
        [
            ("ball", 0, (-6.0, 0, 3.1), (2.3, 1.45, 1.6)),
            ("limb", 0.6, (-5.6, 0, 3.5), (-1.6, 0, 4.1), 1.42, 1.32),
            ("limb", 0.6, (-1.6, 0, 4.1), (3.2, 0, 3.3), 1.32, 1.35),
            ("limb", 0.8, (3.2, 0, 3.4), (6.0, 0, 5.2), 1.3, 0.98),
            ("ball", 0.5, (7.0, 0, 5.75), (1.45, 1.0, 0.98)),
            ("ball", 0.4, (8.05, 0, 5.5), (0.85, 0.58, 0.52)),
            ("limb", 0.4, (3.3, 0.8, 2.6), (3.9, 0.85, 0.55), 0.62, 0.34),
            ("ball", 0.25, (4.25, 0.85, 0.32), (0.7, 0.38, 0.32)),
            ("ball", 0.6, (-5.5, 1.05, 2.3), (1.35, 0.65, 1.3)),
            ("limb", 0.35, (-5.7, 1.15, 1.4), (-6.5, 1.2, 0.5), 0.5, 0.32),
            ("limb", 0.25, (-6.4, 1.2, 0.34), (-5.2, 1.25, 0.28), 0.32, 0.28),
            ("limb", 0.6, (-7.6, 0, 3.2), (-10.4, 0, 2.3), 0.42, 0.3),
            ("limb", 0.3, (-10.4, 0, 2.3), (-13.0, 0, 2.7), 0.3, 0.24),
        ]
    )
    nose, eye = (8.85, 0, 5.5), (7.55, 0.72, 6.05)
    axis = [(-13, 2.7), (-10.4, 2.3), (-7.6, 3.1), (-5.6, 3.3), (-1.6, 3.95), (3.2, 3.2), (6.0, 5.1), (7.0, 5.62), (8.8, 5.42)]

    def look(p, r):
        face = smooth(5.6, 7.6, p[:, 0])
        tail = smooth(-7.8, -8.8, p[:, 0])
        length = 0.56 * (1 - 0.6 * face) + 0.3 * tail
        length = np.where((p[:, 2] < 1.2) & (p[:, 0] > -7.6), 0.22, length)
        up = smooth(118, 104, around(p, axis) + 5 * noise(p, 0.8, 6)[:, 0])
        up = np.where(p[:, 2] < 2.2, smooth(0.75, 1.15, p[:, 2]), up)
        up = np.maximum(up, tail)[:, None]
        brown = shades(p, r, (0.15, 0.068, 0.028), (0.2, 0.095, 0.04), (0.27, 0.15, 0.075), 1.0, 5.0, 0.18)
        white = np.array((0.84, 0.79, 0.68)) * np.exp(r.normal(0, 0.08, (len(p), 1)))
        tint = white * (1 - up) + brown * up
        tint[p[:, 0] < -11.0] = (0.012, 0.01, 0.01)
        chance = clear_of(p, [(eye, 0.17, 0.25), ((8.86, 0, 5.5), 0.14, 0.24)])
        return length, 0.86 + 0.06 * face, comb(p, nose, 0.12), np.clip(tint, 0.004, 0.95), np.full(len(p), 0.0075), chance

    return dict(
        body=body, low=(-14, -2.4, -0.2), high=(9.4, 2.4, 7.4), look=look, hairs=230000, root=(0.09, 0.06, 0.045), eye=(eye, 0.2),
        ear=((6.5, 0.72, 6.42), 0.62, (0.2, 0.12, 0.09), 0.3), ear_turn=30, nose=((8.8, 0, 5.52), (0.16, 0.18, 0.14), (0.1, 0.045, 0.04)),
        whisk=((8.3, 0.4, 5.4), 11, 1.9), skin=(0.4, 0.28, 0.24), claw=0.1, feet=[], width=(-14.2, 9.6), top=7.5, scale=0.55,
    )


def skunk():
    """striped skunk, 1 unit is 2.5 centimeters: two white stripes along a black back and a tail like a plume"""
    body = Body(
        [
            ("ball", 0, (-2.6, 0, 4.3), (4.3, 2.6, 2.75)),
            ("ball", 1.0, (2.0, 0, 3.8), (3.1, 2.1, 2.3)),
            ("limb", 0.9, (3.8, 0, 3.9), (5.8, 0, 3.8), 1.7, 1.25),
            ("ball", 0.6, (6.7, 0, 3.7), (1.55, 1.15, 1.12)),
            ("limb", 0.5, (7.4, 0, 3.45), (8.8, 0, 3.15), 0.76, 0.4),
            ("ball", 0.25, (6.0, 1.0, 4.4), (0.32, 0.22, 0.36)),
            ("limb1", 0.5, (2.8, -1.2, 2.7), (3.5, -1.25, 0.65), 0.9, 0.5),
            ("ball1", 0.3, (3.95, -1.25, 0.38), (0.9, 0.5, 0.4)),
            ("limb1", 0.5, (2.4, 1.2, 2.7), (1.9, 1.25, 0.65), 0.9, 0.5),
            ("ball1", 0.3, (2.35, 1.25, 0.38), (0.9, 0.5, 0.4)),
            ("ball", 0.8, (-4.2, 1.5, 3.0), (1.9, 1.0, 1.9)),
            ("limb1", 0.5, (-4.4, -1.65, 1.9), (-4.0, -1.7, 0.6), 0.8, 0.5),
            ("ball1", 0.3, (-3.55, -1.7, 0.38), (1.05, 0.5, 0.4)),
            ("limb1", 0.5, (-4.8, 1.65, 1.9), (-5.8, 1.7, 0.6), 0.8, 0.5),
            ("ball1", 0.3, (-5.35, 1.7, 0.38), (1.05, 0.5, 0.4)),
            ("limb", 0.8, (-6.2, 0, 4.7), (-8.8, 0, 5.7), 0.62, 0.5),
            ("limb", 0.5, (-8.8, 0, 5.7), (-11.6, 0, 4.7), 0.5, 0.35),
        ]
    )
    nose, eye = (9.2, 0, 3.2), (7.55, 0.74, 3.98)
    axis = [(-6, 4.0), (-2.6, 4.2), (2, 3.7), (5.8, 3.75), (9, 3.2)]

    def look(p, r):
        face = smooth(5.0, 7.2, p[:, 0])
        tail = smooth(-6.4, -7.6, p[:, 0]) * smooth(3.2, 4.2, p[:, 2])
        length = (1.25 - 0.95 * face) * (1 - tail) + 2.7 * tail
        length = np.where((p[:, 2] < 1.7) & (tail < 0.1), 0.3, length)
        a = around(p, axis) + 5 * noise(p, 1.0, 6)[:, 0]
        x = p[:, 0]
        stripe = (a > 22 + 14 * smooth(4.0, 2.0, x)) & (a < 62 + 6 * smooth(2.0, -4.0, x)) & (x < 4.2) & (x > -6.6)
        nape = (a < 62) & (x >= 4.0) & (x < 6.1)
        blaze = (np.abs(p[:, 1]) < 0.17) & (x > 6.0) & (x < 8.4) & (p[:, 2] > 3.7)
        white = stripe | nape | blaze | ((tail > 0.4) & (r.random(len(p)) < 0.36))
        tint = np.where(white[:, None], (0.8, 0.77, 0.7), (0.011, 0.0095, 0.009)) * np.exp(r.normal(0, 0.14, (len(p), 1)))
        stroke = comb(p, nose, 0.2)
        stroke = np.where((tail > 0.3)[:, None], np.array((-1.0, 0, -0.1)) + r.normal(0, 0.24, (len(p), 3)), stroke)
        chance = clear_of(p, [(eye, 0.15, 0.22), ((9.2, 0, 3.2), 0.18, 0.3)])
        return length, 0.86 - 0.12 * tail, stroke, np.clip(tint, 0.004, 0.95), np.full(len(p), 0.0105), chance

    return dict(
        body=body, low=(-12.4, -3.4, -0.2), high=(9.8, 3.4, 8.0), look=look, hairs=250000, root=(0.02, 0.018, 0.017), eye=(eye, 0.17),
        nose=((9.12, 0, 3.22), (0.2, 0.22, 0.18), (0.02, 0.015, 0.015)), whisk=((8.6, 0.4, 3.1), 7, 1.3), skin=(0.05, 0.04, 0.04), claw=0.3, feet=[],
        width=(-15.6, 9.9), top=8.9, scale=0.55, exposure=0.35,
    )


def fox():
    """gray fox, 1 unit is 4 centimeters: grizzled back, rusty neck and legs, white throat, a black line along the tail"""
    body = Body(
        [
            ("ball", 0, (-3.0, 0, 6.7), (2.6, 1.35, 1.55)),
            ("limb", 0.8, (-3.0, 0, 6.8), (2.4, 0, 6.7), 1.4, 1.42),
            ("ball", 0.8, (2.6, 0, 6.4), (1.9, 1.3, 1.75)),
            ("limb", 0.9, (3.3, 0, 7.2), (5.1, 0, 8.9), 1.2, 0.95),
            ("ball", 0.5, (5.9, 0, 9.3), (1.25, 1.0, 0.98)),
            ("ball", 0.4, (5.6, 0.62, 8.95), (0.85, 0.5, 0.65)),
            ("limb", 0.45, (6.8, 0, 9.05), (8.2, 0, 8.7), 0.52, 0.27),
            ("limb", 0.25, (5.5, 0.55, 9.9), (5.2, 0.86, 11.25), 0.52, 0.1),
            ("limb1", 0.6, (2.8, -0.6, 5.7), (3.1, -0.65, 3.3), 0.95, 0.48),
            ("limb1", 0.3, (3.1, -0.65, 3.3), (2.7, -0.65, 0.8), 0.38, 0.29),
            ("ball1", 0.2, (3.0, -0.65, 0.36), (0.62, 0.37, 0.35)),
            ("limb1", 0.6, (2.8, 0.6, 5.7), (4.1, 0.65, 3.6), 0.95, 0.48),
            ("limb1", 0.3, (4.1, 0.65, 3.6), (4.7, 0.65, 1.1), 0.38, 0.29),
            ("ball1", 0.2, (5.1, 0.65, 0.7), (0.62, 0.37, 0.35)),
            ("ball1", 0.8, (-3.5, -0.75, 5.7), (1.35, 0.65, 1.6)),
            ("limb1", 0.5, (-3.1, -0.8, 4.8), (-4.2, -0.8, 3.0), 0.85, 0.42),
            ("limb1", 0.3, (-4.2, -0.8, 3.0), (-3.7, -0.8, 0.8), 0.34, 0.28),
            ("ball1", 0.2, (-3.35, -0.8, 0.36), (0.62, 0.37, 0.35)),
            ("ball1", 0.8, (-3.6, 0.75, 5.7), (1.35, 0.65, 1.6)),
            ("limb1", 0.5, (-3.7, 0.8, 4.8), (-5.3, 0.8, 3.3), 0.85, 0.42),
            ("limb1", 0.3, (-5.3, 0.8, 3.3), (-6.0, 0.8, 1.2), 0.34, 0.28),
            ("ball1", 0.2, (-5.7, 0.8, 0.75), (0.62, 0.37, 0.35)),
            ("limb", 0.6, (-5.0, 0, 7.0), (-7.4, 0, 5.8), 0.45, 0.6),
            ("limb", 0.5, (-7.4, 0, 5.8), (-11.8, 0, 4.4), 0.6, 0.36),
        ]
    )
    nose, eye = (8.6, 0, 8.72), (6.75, 0.66, 9.58)
    axis = [(-12, 4.4), (-7.4, 5.8), (-5, 6.9), (-3, 6.7), (2.4, 6.6), (3.3, 7.0), (5.1, 8.8), (5.9, 9.2), (8.2, 8.65)]

    def look(p, r):
        n = len(p)
        x, z = p[:, 0], p[:, 2]
        face = smooth(4.6, 6.4, x)
        tail = smooth(-5.4, -6.6, x) * smooth(3.6, 4.0, z)
        leg = smooth(4.9, 4.2, z) * (1 - tail)
        length = (0.95 - 0.7 * face) * (1 - tail) * (1 - 0.75 * leg) + 1.35 * tail
        length = np.where(z > 9.95, 0.16, length)
        a = around(p, axis) + 6 * noise(p, 1.0, 6)[:, 0]
        gray = mixed(r, n, ((0.42, 0.4, 0.37), (0.16, 0.15, 0.14), (0.03, 0.028, 0.026)), (0.42, 0.3, 0.28))
        rust = mixed(r, n, ((0.3, 0.145, 0.06), (0.3, 0.28, 0.26), (0.06, 0.045, 0.035)), (0.7, 0.18, 0.12), 0.2)
        white = np.array((0.8, 0.76, 0.69)) * np.exp(r.normal(0, 0.1, (n, 1)))
        low = smooth(78, 98, a)[:, None]
        tint = gray * (1 - low) + rust * low
        belly = smooth(135, 150, a)[:, None]
        tint = tint * (1 - belly) + white * belly
        neck = (smooth(3.0, 3.8, x) * smooth(5.7, 5.0, x) * smooth(42, 62, a) * smooth(140, 120, a))[:, None]
        tint = tint * (1 - neck) + rust * neck
        throat = (x > 4.2) & (x < 8.0) & (a > 112)
        tint[throat] = white[throat]
        tint[leg > 0.5] = rust[leg > 0.5] * 0.9
        tint[z > 10.2] = gray[z > 10.2] * 0.8
        dark = (np.abs(x - 7.35) < 0.3) & (a > 60) & (a < 135)
        tint[dark] *= 0.12
        line = (tail > 0.3) & ((a < 34) | (x < -11.0))
        tint[line] = (0.014, 0.012, 0.011)
        stroke = comb(p, nose, 0.3)
        stroke = np.where((leg > 0.5)[:, None], np.array((-0.2, 0, -1.0)), stroke)
        stroke = np.where((z > 9.95)[:, None], np.array((-0.2, 0, 1.0)), stroke)
        stroke = np.where((tail > 0.3)[:, None], np.array((-1.0, 0, -0.34)) + r.normal(0, 0.16, (n, 3)), stroke)
        chance = clear_of(p, [(eye, 0.13, 0.2), ((8.6, 0, 8.72), 0.17, 0.28)])
        return length, 0.86 - 0.1 * tail, stroke, np.clip(tint, 0.004, 0.95), np.full(n, 0.0095), chance

    return dict(
        body=body, low=(-12.6, -2.4, -0.1), high=(9.1, 2.4, 11.8), look=look, hairs=270000, root=(0.09, 0.08, 0.07), eye=(eye, 0.17),
        nose=((8.5, 0, 8.76), (0.18, 0.19, 0.16), (0.015, 0.012, 0.012)), whisk=((7.9, 0.25, 8.65), 8, 1.5), skin=(0.05, 0.04, 0.04), claw=0.2, feet=[],
        width=(-13.9, 9.3), top=11.9, scale=0.5, exposure=0.2,
    )


def chipmunk():
    """a chipmunk: stripes along the back and through the eye, a thin bushy tail"""
    body = Body(
        [
            ("ball", 0, (-0.6, 0, 2.75), (2.9, 1.6, 1.9)),
            ("ball", 0.7, (-2.5, 0, 2.6), (2.0, 1.6, 1.95)),
            ("ball", 0.7, (1.8, 0, 3.0), (1.95, 1.35, 1.55)),
            ("ball", 0.7, (4.1, 0, 4.0), (1.6, 1.15, 1.2)),
            ("ball", 0.4, (5.3, 0, 3.68), (0.95, 0.64, 0.62)),
            ("ball", 0.2, (6.0, 0, 3.62), (0.4, 0.34, 0.32)),
            ("limb", 0.4, (2.4, 0.85, 2.2), (3.0, 0.9, 0.55), 0.52, 0.24),
            ("ball", 0.5, (-2.0, 1.2, 1.6), (1.6, 0.65, 1.4)),
            ("limb", 0.3, (-2.5, 1.3, 0.85), (-2.7, 1.3, 0.42), 0.42, 0.22),
            ("limb", 0.5, (-4.2, 0, 2.1), (-6.4, 0, 2.3), 0.27, 0.22),
            ("limb", 0.2, (-6.4, 0, 2.3), (-9.0, 0, 3.6), 0.22, 0.18),
            ("limb", 0.2, (-9.0, 0, 3.6), (-11.0, 0, 5.8), 0.18, 0.12),
        ]
    )
    nose, eye = (6.4, 0, 3.66), (4.86, 0.92, 4.3)
    axis = [(-4.5, 2.4), (-0.6, 2.6), (1.8, 2.9), (4.1, 3.9), (6, 3.6)]

    def look(p, r):
        n = len(p)
        x = p[:, 0]
        face = smooth(3.0, 5.2, x)
        tail = smooth(-4.6, -5.6, x)
        length = (0.72 - 0.42 * face) * (1 - tail) + 0.95 * tail
        length = np.where((p[:, 2] < 1.0) & (tail < 0.1), 0.2, length)
        a = around(p, axis) + 2.2 * noise(p, 0.7, 6)[:, 0]
        rust = np.array((0.26, 0.135, 0.058)) * np.exp(r.normal(0, 0.24, (n, 1)))
        dark = np.array((0.035, 0.022, 0.015)) * np.exp(r.normal(0, 0.2, (n, 1)))
        pale = np.array((0.52, 0.46, 0.37)) * np.exp(r.normal(0, 0.12, (n, 1)))
        white = np.array((0.78, 0.73, 0.64)) * np.exp(r.normal(0, 0.1, (n, 1)))
        tint = rust.copy()
        for lo, hi, c in ((0, 9, dark), (9, 21, pale), (21, 34, dark), (34, 47, white), (47, 58, dark)):
            q = (a >= lo) & (a < hi) & (x < 3.0) & (tail < 0.2)
            tint[q] = c[q]
        q = a > 118
        tint[q] = white[q]
        # the face: a dark line through the eye, a pale one above and one below
        dy = p[:, 2] - (4.3 - 0.16 * (x - 4.86))
        for lo, hi, c in ((-0.16, 0.16, dark), (0.16, 0.42, white), (-0.44, -0.16, white), (0.42, 0.62, dark), (-0.62, -0.44, dark)):
            q = (dy > lo) & (dy < hi) & (x > 3.2) & (np.abs(p[:, 1]) > 0.25)
            tint[q] = c[q]
        mix = mixed(r, n, ((0.36, 0.18, 0.06), (0.02, 0.015, 0.012), (0.55, 0.42, 0.25)), (0.42, 0.33, 0.25))
        tint = np.where((tail > 0.4)[:, None], mix, tint)
        stroke = comb(p, nose, 0.14)
        way = np.where((x < -9.0)[:, None], np.array((-0.7, 0, 0.75)), np.array((-0.95, 0, 0.3)))
        stroke = np.where((tail > 0.4)[:, None], way + r.normal(0, 0.12, (n, 3)), stroke)
        chance = clear_of(p, [(eye, 0.19, 0.27), ((6.4, 0, 3.66), 0.12, 0.2)])
        return length, 0.88 - 0.2 * tail, stroke, np.clip(tint, 0.004, 0.95), np.full(n, 0.0075), chance

    return dict(
        body=body, low=(-11.6, -2.4, -0.1), high=(6.9, 2.4, 6.6), look=look, hairs=240000, root=(0.05, 0.042, 0.038), eye=(eye, 0.25),
        ear=((3.35, 0.72, 4.95), 0.66, (0.24, 0.13, 0.08), 0.24), ear_turn=38, nose=((6.38, 0, 3.7), (0.1, 0.12, 0.09), (0.2, 0.1, 0.09)),
        whisk=((5.8, 0.35, 3.6), 12, 1.8), feet=[((3.0, 0.92, 0.32), 0.85, 0.15, 0.7), ((-2.6, 1.34, 0.25), 1.9, 0.19, 0.6)],
        skin=(0.4, 0.24, 0.18), claw=0.13, width=(-12.4, 7.4), top=7.4, scale=0.6,
    )


# ---------- putting one animal on the stage
def curve_tube(points, r0, r1, sides=14, steps=44):
    P = np.array(points, "f4")
    t = np.linspace(0, len(P) - 1, steps)
    # Catmull-Rom through the points
    Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]])
    i = np.minimum(t.astype(int), len(P) - 2)
    u = (t - i)[:, None]
    a, b, c, d = Q[i], Q[i + 1], Q[i + 2], Q[i + 3]
    line = 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u**2 + (3 * b - a - 3 * c + d) * u**3)
    go = np.gradient(line, axis=0)
    go /= np.linalg.norm(go, axis=1, keepdims=True)
    side = np.cross(go, (0, 0, 1.0))
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    up = np.cross(side, go)
    rad = np.linspace(r0, r1, steps)
    rad[-3:] *= (0.85, 0.6, 0.15)
    ang = np.linspace(0, 2 * np.pi, sides, endpoint=False)
    v = line[:, None] + rad[:, None, None] * (np.cos(ang)[None, :, None] * side[:, None] + np.sin(ang)[None, :, None] * up[:, None])
    f = []
    for a in range(steps - 1):
        for b in range(sides):
            c = (b + 1) % sides
            f += [(a * sides + b, a * sides + c, (a + 1) * sides + c), (a * sides + b, (a + 1) * sides + c, (a + 1) * sides + b)]
    return v.reshape(-1, 3), np.array(f), line, go, rad


def ear(at, r, color, open_to, mats, seed, side):
    """a thin shell, open to the front and the side"""
    n, m = 26, 14
    u = np.linspace(-0.2 * np.pi, 1.2 * np.pi, n)
    w = np.linspace(0, 1, m)
    U, W = np.meshgrid(u, w, indexing="ij")
    x = np.cos(U) * W * 0.86
    z = np.sin(U) * W + 0.18
    y = -(W**2) * 0.35 + 0.35
    v = np.stack([x * r, y * r * 1.0, z * r], -1).reshape(-1, 3)
    turn = math.radians(open_to)
    c, s = math.cos(turn), math.sin(turn)
    v = v @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1.0]]).T
    v[:, 1] *= side
    v += np.array(at) * (1, side, 1)
    f = []
    for a in range(n - 1):
        for b in range(m - 1):
            i = a * m + b
            f += [(i, i + 1, i + m + 1), (i, i + m + 1, i + m)]
    ob = solid("ear", v, np.array(f), mats)
    mod = ob.modifiers.new("thick", "SOLIDIFY")
    mod.thickness = r * 0.07
    return v.reshape(n, m, 3)


def foot(at, length, r, spread, side, skin, claw, claws):
    x, y, z = at
    y *= side
    v, f, *_ = curve_tube([(x - r, y, z), (x + length * 0.3, y, r * 0.95), (x + length * 0.62, y, r * 0.8)], r * 1.05, r * 0.95)
    solid("foot", v, f, skin)
    for i in range(4):
        k = (i - 1.5) / 1.5
        y0 = y + k * r * 0.75
        y1 = y + k * r * (0.75 + spread)
        reach = length * (0.42 - 0.07 * abs(k))
        x0 = x + length * 0.52
        v, f, *_ = curve_tube([(x0, y0, r * 0.7), (x0 + reach * 0.55, (y0 + y1) / 2, r * 0.72), (x0 + reach, y1, r * 0.36)], r * 0.42, r * 0.3, 10, 16)
        solid("toe", v, f, skin)
        tip = np.array([x0 + reach, y1, r * 0.4])
        v, f, *_ = curve_tube([tip, tip + (claw * 0.55, 0, 0.04), tip + (claw, 0, -r * 0.28)], r * 0.2, r * 0.03, 8, 10)
        solid("claw", v, f, claws)


def thin_tail(a, skin, fur, q):
    v, f, line, go, rr = curve_tube(a["tail"], *a["tail_r"])
    solid("tail", v, f, skin)
    n = a.get("tail_hairs", 9000)
    i = q.integers(0, len(line), n)
    ang = q.uniform(0, 2 * np.pi, n)
    side = np.cross(go[i], (0, 0, 1.0))
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    up = np.cross(side, go[i])
    out = np.cos(ang)[:, None] * side + np.sin(ang)[:, None] * up
    root = line[i] + out * rr[i][:, None] + go[i] * q.uniform(-0.1, 0.1, (n, 1))
    d = go[i] + out * 0.35 + q.normal(0, 0.1, (n, 3))
    u = np.linspace(0, 1, 4)[None, :, None]
    hair = root[:, None] + d[:, None] * u * a.get("tail_len", 0.32) * q.uniform(0.6, 1.1, (n, 1, 1))
    dark, pale = a["tail_c"]
    tint = np.where((out[:, 2] > -0.15)[:, None], dark, pale) * np.exp(q.normal(0, 0.25, (n, 1)))
    strands("tailhair", hair, np.tile([0.008, 0.008, 0.006, 0.002], (n, 1)), tint, fur)


def stage(a, name, folder, scale, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    skin = plain("skin", a["skin"], 0.55, 0.05, 0.35)
    claws = plain("claws", a.get("claw_c", (0.24, 0.19, 0.15)), 0.35, 0.2)
    v, f = a["body"].mesh(a["low"], a["high"], a.get("step", 0.075))
    under = plain("under", (0.02, 0.02, 0.02), 0.9)
    own = under.node_tree.nodes.new("ShaderNodeAttribute")
    own.attribute_name = "coat"
    under.node_tree.links.new(own.outputs["Color"], next(n for n in under.node_tree.nodes if n.type == "BSDF_PRINCIPLED").inputs["Base Color"])
    me = solid("body", v, f, under).data
    own = me.color_attributes.new("coat", "FLOAT_COLOR", "POINT")
    own.data.foreach_set("color", np.c_[a["look"](v, np.random.default_rng(2))[3] * 0.6, np.ones(len(v))].astype("f4").ravel())
    pts, rad, tint = coat(a["body"], v, f, a["hairs"], a["look"])
    fur = fur_material("fur", a["root"])
    strands("coat", pts, rad, tint, fur)
    # eyes
    at, r = a["eye"]
    black = plain("eye", (0.004, 0.003, 0.003), 0.04, 1.0)
    for side in (1, -1):
        sphere(np.array(at) * (1, side, 1), r, black)
    at, r, c = a["nose"]
    sphere(at, 1, plain("nose", c, 0.3, 0.4, 0.3), r)
    # ears with short hair on them
    at, r, c, turn = a.get("ear", (None, 0, (0, 0, 0), 0))
    inner = plain("ear", c, 0.6, 0, 0.4)
    q = np.random.default_rng(4)
    for side in (1, -1) if "ear" in a else ():
        g = ear(at, r, c, a.get("ear_turn", 35), inner, 4, side)
        i, j = q.integers(0, g.shape[0], 2600), q.integers(3, g.shape[1], 2600)
        root = g[i, j] + q.normal(0, r * 0.03, (2600, 3))
        out = g[i, j] - np.array(at) * (1, side, 1)
        out /= np.linalg.norm(out, axis=1, keepdims=True) + 1e-6
        out += q.normal(0, 0.25, out.shape) + np.array([-0.25, 0.15 * side, 0.2])
        u = np.linspace(0, 1, 4)[None, :, None]
        hair = root[:, None] + out[:, None] * u * r * turn * 0.55 * q.uniform(0.5, 1, (2600, 1, 1))
        strands("earhair", hair, np.tile([0.008, 0.008, 0.006, 0.002], (2600, 1)), np.array(c) * 1.5 * np.exp(q.normal(0, 0.3, (2600, 1))), fur)
    if "tail" in a:
        thin_tail(a, skin, fur, q)
    # feet
    for at, length, r, spread in a["feet"]:
        for side in (1, -1):
            foot(at, length, r, spread, side, skin, a["claw"] if at[0] < 0 or "dig" not in a else a["dig"], claws)
    pts, rad, tint = whiskers(a["whisk"][0], (1, -1), a["whisk"][1], a["whisk"][2], 8)
    strands("whiskers", pts, rad, tint, fur_material("wh", (0.1, 0.08, 0.07), 0.3))
    for extra in a.get("extra", []):
        extra(skin, claws, fur)

    # light: a warm lamp in front and above, a cool rim from behind, the sky all around
    def lamp(name, at, size, power, color):
        l = bpy.data.lights.new(name, "AREA")
        l.size, l.energy, l.color = size, power, color
        ob = bpy.data.objects.new(name, l)
        ob.location = at
        mid = np.array([0.5, 0, 2.2])
        d = mid - np.array(at)
        ob.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
        bpy.context.collection.objects.link(ob)

    k = (a["width"][1] - a["width"][0]) / 18
    lamp("key", (9 * k, -17 * k, 17 * k), 9 * k, 5200 * k * k, (1, 0.9, 0.76))
    lamp("fill", (-14 * k, -20 * k, 6 * k), 16 * k, 1300 * k * k, (0.75, 0.86, 1))
    lamp("rim", (-7 * k, 15 * k, 15 * k), 7 * k, 3400 * k * k, (0.8, 0.9, 1))
    lamp("rim2", (15 * k, 11 * k, 9 * k), 6 * k, 3200 * k * k, (1, 0.86, 0.7))
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.6, 0.75, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.35
    # a floor that only gives back a little light
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0))
    floor = bpy.context.object
    floor.data.materials.append(plain("floor", (0.09, 0.11, 0.05), 0.9))
    floor.visible_camera = False

    x0, x1 = a["width"]
    z0, z1 = -0.6, a["top"]
    cam = bpy.data.cameras.new("cam")
    cam.type = "ORTHO"
    ob = bpy.data.objects.new("cam", cam)
    tilt = math.radians(a.get("tilt", 7))
    mid = np.array([(x0 + x1) / 2, 0, (z0 + z1) / 2])
    ob.location = mid + 60 * np.array([0, -math.cos(tilt), math.sin(tilt)])
    ob.rotation_euler = (math.pi / 2 - tilt, 0, 0)
    bpy.context.collection.objects.link(ob)
    sc.camera = ob
    scale *= a.get("scale", 1)  # the visitors to the cameras are shown small
    W, Hh = round((x1 - x0) * scale), round((z1 - z0) * scale)
    cam.ortho_scale = max(x1 - x0, z1 - z0)
    sc.render.resolution_x, sc.render.resolution_y = W, Hh
    sc.render.film_transparent = True
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.max_bounces = 10
    c.transmission_bounces = 8
    c.transparent_max_bounces = 12
    sc.cycles_curves.shape = "RIBBONS"
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.view_settings.exposure = a.get("exposure", 0)
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.filepath = str(Path(folder) / f"{name}.png")
    bpy.ops.render.render(write_still=True)


ANIMALS = {"gopher": gopher, "vole": vole, "mouse": mouse, "shrew": shrew, "weasel": weasel, "skunk": skunk, "fox": fox, "chipmunk": chipmunk}

if __name__ == "__main__":
    args = sys.argv[1:]
    opt = {k: float(args.pop(args.index(k) + 1)) for k in ("--scale", "--samples") if k in args}
    args = [a for a in args if a not in ("--scale", "--samples")]
    for n in args[1:] or ANIMALS:
        stage(ANIMALS[n](), n, args[0], opt.get("--scale", SCALE), int(opt.get("--samples", 96)))
