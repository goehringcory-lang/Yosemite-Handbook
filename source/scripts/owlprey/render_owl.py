"""A great gray owl coming in to land on its prey, built feather by feather in Blender.

  pip install bpy numpy scipy scikit-image pillow
  python3 render_owl.py OUTPUT_FOLDER [--width 1100] [--samples 64]

Measures in centimeters: 137 to 152 from wingtip to wingtip, 61 to 84 long. The owl looks along +x, its left wing points
to +y, z is up. Wing and tail feathers are thin curved sheets with dark bars; body and head wear short soft strands.
"""

import math
import sys
from pathlib import Path

import bpy
import numpy as np
from render_animals import Body, fur_material, material, noise, plain, smooth, solid, sphere, strands

r = np.random.default_rng(5)


def unit(v):
    v = np.asarray(v, "f8")
    return v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-9)


# ---------- one feather: from its root along d, flat side toward n
def feather(root, d, n, length, width, droop=0.1, twist=0.0, cup=0.12, tip=0.62):
    d, n = unit(d), unit(n)
    s = unit(np.cross(d, n))
    n = np.cross(s, d)
    u = np.linspace(0, 1, 13)
    # narrow at the root, widest beyond the middle, round at the end
    w = width * np.minimum(1, 0.32 + u * 1.5) * np.sqrt(np.clip(1 - ((u - tip).clip(0) / (1 - tip)) ** 2.4, 0, 1))
    line = root + np.outer(u * length, d) - np.outer(droop * length * u**2, n)
    v = np.linspace(-1, 1, 7)
    a = twist * u
    side = np.outer(np.cos(a), s) + np.outer(np.sin(a), n)
    up = np.outer(np.cos(a), n) - np.outer(np.sin(a), s)
    P = line[:, None] + side[:, None] * (w[:, None] * v[None] / 2)[..., None] - up[:, None] * (cup * w[:, None] * v[None] ** 2 / 2)[..., None]
    uv = np.stack(np.broadcast_arrays(v[None] * 0.5 + 0.5, u[:, None] * length), -1)
    return P.reshape(-1, 3), uv.reshape(-1, 2)


GRID = np.array([(i * 7 + j, i * 7 + j + 1, (i + 1) * 7 + j + 1, (i + 1) * 7 + j) for i in range(12) for j in range(6)])


class Plumes:
    """collects feathers and makes one mesh of them"""

    def __init__(self):
        self.v, self.uv, self.seed = [], [], []

    def add(self, *a, phase=None, **k):
        """phase: where the bars begin. Neighbors with nearly the same phase carry their bars on from feather to feather."""
        p, uv = feather(*a, **k)
        self.v.append(p)
        self.uv.append(uv)
        self.seed.append(np.full(len(p), r.random() if phase is None else phase + r.normal(0, 0.05)))

    def mesh(self, name, mat):
        f = np.vstack([GRID + i * 91 for i in range(len(self.v))])
        ob = solid(name, np.vstack(self.v), f, mat)
        me = ob.data
        uv = me.attributes.new("vane", "FLOAT2", "POINT")
        uv.data.foreach_set("vector", np.vstack(self.uv).astype("f4").ravel())
        s = me.attributes.new("seed", "FLOAT", "POINT")
        s.data.foreach_set("value", np.concatenate(self.seed).astype("f4"))
        return ob


def barred(name, pale, dark, every, share, blur, mottle, through=0.25):
    """a feather with dark bars across it, a shaft, and a little light that shines through"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    N, L = t.nodes.new, t.links.new

    def math_(op, a, b=0.0, c=0.0):
        o = N("ShaderNodeMath")
        o.operation = op
        for s, v in zip(o.inputs, (a, b, c)):
            if hasattr(v, "is_output"):
                L(v, s)
            else:
                s.default_value = v
        return o.outputs[0]

    at, sd = N("ShaderNodeAttribute"), N("ShaderNodeAttribute")
    at.attribute_name, sd.attribute_name = "vane", "seed"
    xyz = N("ShaderNodeSeparateXYZ")
    L(at.outputs["Vector"], xyz.inputs[0])
    across, along = xyz.outputs[0], xyz.outputs[1]
    tex = N("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = 1.0
    tex.inputs["Detail"].default_value = 4
    pos = N("ShaderNodeCombineXYZ")
    L(math_("MULTIPLY", across, 5.0), pos.inputs[0])
    L(math_("MULTIPLY", along, 1.3), pos.inputs[1])
    L(math_("MULTIPLY", sd.outputs["Fac"], 90.0), pos.inputs[2])
    L(pos.outputs[0], tex.inputs["Vector"])
    # bars bow a little toward the tip at the edges
    bow = math_("MULTIPLY", math_("ABSOLUTE", math_("SUBTRACT", across, 0.5)), 1.6)
    wave = math_("ADD", math_("SUBTRACT", along, bow), math_("MULTIPLY", math_("SUBTRACT", tex.outputs[0], 0.5), mottle))
    phase = math_("FRACT", math_("ADD", math_("DIVIDE", wave, every), sd.outputs["Fac"]))
    near = math_("ABSOLUTE", math_("SUBTRACT", phase, 0.5))
    bar = N("ShaderNodeMapRange")
    bar.interpolation_type = "SMOOTHSTEP"
    L(near, bar.inputs["Value"])
    bar.inputs["From Min"].default_value, bar.inputs["From Max"].default_value = share / 2 + blur, share / 2 - blur
    shaft = math_("LESS_THAN", math_("ABSOLUTE", math_("SUBTRACT", across, 0.5)), 0.014)
    mix = N("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[6].default_value, mix.inputs[7].default_value = (*pale, 1), (*dark, 1)
    L(math_("MAXIMUM", bar.outputs[0], shaft), mix.inputs[0])
    tone = N("ShaderNodeMix")
    tone.data_type, tone.blend_type = "RGBA", "MULTIPLY"
    tone.inputs[0].default_value = 1
    L(mix.outputs[2], tone.inputs[6])
    g = math_("ADD", 0.62, math_("MULTIPLY", tex.outputs[0], 0.72))
    c3 = N("ShaderNodeCombineColor")
    for s in c3.inputs[:3]:
        L(g, s)
    L(c3.outputs[0], tone.inputs[7])
    d, l, s, o = N("ShaderNodeBsdfDiffuse"), N("ShaderNodeBsdfTranslucent"), N("ShaderNodeMixShader"), N("ShaderNodeOutputMaterial")
    L(tone.outputs[2], d.inputs[0])
    L(tone.outputs[2], l.inputs[0])
    s.inputs[0].default_value = through
    L(d.outputs[0], s.inputs[1])
    L(l.outputs[0], s.inputs[2])
    L(s.outputs[0], o.inputs[0])
    return m


BAR = 5.2  # centimeters from one dark bar to the next


# ---------- a wing. side: 1 left, -1 right
def wing(side, raise_, pitch, sweep, quills, under, over):
    ra, p = math.radians(raise_), math.radians(pitch)
    out = np.array([math.sin(math.radians(sweep)), side * math.cos(ra), math.sin(ra)])
    out = unit(out)
    back = np.array([-math.cos(p), 0, -math.sin(p)])
    back = unit(back - (back @ out) * out)
    top = np.cross(out, back) * side  # the upper side of the wing
    top = top * (1 if top[0] < 0 or top[2] > 0 else -1)
    S = np.array([5.0, side * 7.0, 4.5])
    E = S + out * 15 + back * 5.0
    W = E + out * 19 - back * 6.5
    T = W + out * 15 + back * 1.0

    def bone(q):
        """a point on the arm: 0 shoulder, 1 elbow, 2 wrist, 3 fingertip"""
        i = min(int(q), 2)
        a, b = ((S, E), (E, W), (W, T))[i]
        return a + (b - a) * (q - i)

    # flight feathers: the outer ones point outward like fingers, the inner ones backward
    for i in range(10):
        k = i / 9
        ang = math.radians(8 + 74 * (1 - k) ** 0.85)
        d = out * math.cos(ang) + back * math.sin(ang)
        length = np.interp(i, [0, 3, 6, 7, 9], [31, 33, 36, 36, 28])
        root = bone(2.05 + 0.95 * k)
        arc = ((root - W) @ unit(d)) / BAR  # the bars lie in arcs around the wrist
        quills.add(root - top * 0.08 * i, d, top, length, 6.4 - 1.3 * k, droop=-0.10 - 0.05 * k, twist=0.10 * side, tip=0.72 if k > 0.45 else 0.6, phase=0.2 + arc)
    for i in range(13):
        k = i / 12
        d = back * 1.0 + out * (0.10 + 0.16 * k)
        quills.add(bone(1.02 + 1.0 * k) - top * 0.05 * (i % 2), d, top, 32 - 1.5 * k + r.normal(0, 0.4), 6.4, droop=-0.05, twist=0.04 * side, phase=0.2)
    for i in range(6):
        k = i / 5
        quills.add(bone(0.1 + 0.9 * k), back + out * 0.05, top, 26 + 6 * k, 6.6, droop=-0.03, phase=0.2)
    # smaller feathers in rows over the roots of the large ones, on both sides
    for coat, lift in ((over, 0.6), (under, -1.25)):
        for length, wide, row, n in ((12.5, 4.6, 1.2, 38), (9.0, 4.0, 0.0, 42), (6.6, 3.6, -1.2, 44), (4.6, 3.2, -2.2, 44)):
            for i in range(n):
                q = 3.0 * (i + r.uniform(-0.2, 0.2)) / (n - 1)
                q = min(max(q, 0.0), 2.98)
                k = max(0, q - 2)
                ang = math.radians(82 - 58 * k)
                d = out * math.cos(ang) + back * math.sin(ang) + r.normal(0, 0.05, 3)
                at = bone(q) + back * (row + 1.2) + top * lift * (1.0 + 0.35 * (5 - abs(row)) / 5)
                coat.add(at, d, top * (1 if lift > 0 else -1), length * (1 - 0.28 * k) * r.uniform(0.9, 1.1), wide, droop=0.06, cup=0.2)
    return S, E, W, T, out, back, top


HEAD = np.array([17.5, 0, 6.0])
FACE = unit(np.array([1.0, 0, -0.20]))  # where the owl looks


def body_shape():
    return Body(
        [
            ("ball", 0, (-3.0, 0, -1.0), (17.0, 11.0, 10.6)),
            ("ball", 4.0, (8.0, 0, -0.5), (9.0, 11.4, 11.6)),
            ("ball", 3.5, tuple(HEAD - FACE * 2.0), (9.8, 11.6, 11.2)),
            ("ball", 3.0, (-17.0, 0, -0.5), (7.0, 6.0, 4.2)),
            ("limb", 2.5, (3.0, 4.8, -8.5), (9.5, 5.6, -17.0), 4.4, 2.5),
        ]
    )


def plumage(shape, folder=None):
    """short soft strands on body, head and legs, each with the color of its place"""
    v, f = shape.mesh((-26, -17, -23), (31, 17, 20), 0.45)
    solid("skin", v, f, plain("skin", (0.16, 0.145, 0.13), 0.9))
    a, b, c = v[f[:, 0]], v[f[:, 1]], v[f[:, 2]]
    area = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    n = 210000
    pick = r.choice(len(f), n, p=area / area.sum())
    s, t = r.random((2, n, 1))
    s, t = np.where(s + t > 1, 1 - s, s), np.where(s + t > 1, 1 - t, t)
    p = (a[pick] + s * (b[pick] - a[pick]) + t * (c[pick] - a[pick])).astype("f4")
    nor = shape.normal(p, 0.1)
    # the face: seen from the front, its right and its left half are round dishes around the eyes
    side = np.array([0, 1.0, 0])
    up = unit(np.cross(FACE, side)) * 1
    up = up if up[2] > 0 else -up
    q = p - HEAD
    fx, fy, fz = q @ FACE, q @ side, q @ up
    half = np.where(fy >= 0, 1.0, -1.0)
    ex, ez = 3.6, 1.2  # the eye in the face
    dy, dz = fy - half * ex, fz - ez
    rad = np.hypot(dy, dz)
    disc = np.hypot(fy, fz * 1.02 + 0.4)
    face = (fx > 1.0) & (disc < 10.4)
    # stroke of the feathers: backward on the body, outward from each eye on the face
    stroke = np.tile(np.array([-1.0, 0, -0.10]), (n, 1))
    leg = (p[:, 2] < -11.5) & (p[:, 0] > 0)
    stroke[leg] = (0.55, 0, -0.85)
    out = (dy[:, None] * side + dz[:, None] * up) / (rad[:, None] + 0.3)
    stroke[face] = (out + FACE * 0.42)[face]
    stroke += noise(p, 7.0, 3) * 0.12 + r.normal(0, 0.12, (n, 3))
    stroke -= (stroke * nor).sum(1, keepdims=True) * nor * np.where(face, 0.55, 0.85)[:, None]
    stroke = unit(stroke) + nor * np.where(face, 0.18, 0.24)[:, None]
    # colors
    grey, dark, pale = np.array((0.115, 0.098, 0.083)), np.array((0.030, 0.023, 0.019)), np.array((0.42, 0.375, 0.325))
    streak = np.sin(p[:, 1] * 2.1 + noise(p, 3.0, 8)[:, 0] * 3.0) * 0.5 + 0.5
    cross = np.sin(p[:, 0] * 1.9 + noise(p, 2.4, 9)[:, 1] * 2.6 + p[:, 1] * 0.5) * 0.5 + 0.5
    mott = smooth(0.52, 0.8, 0.55 * streak + 0.45 * cross)[:, None]
    light = smooth(3.0, -7.0, p[:, 2])[:, None]
    tint = (grey * (1 - 0.4 * light) + pale * 0.62 * light) * (1 - mott) + dark * mott
    head = (p[:, 0] > 10) & (p[:, 2] > -2.5)
    ringed = np.sin(np.hypot(p[:, 1], p[:, 2] - 6) * 2.3 + noise(p, 1.8, 4)[:, 2] * 1.4) * 0.5 + 0.5
    tint[head] = (grey * 1.05 * (1 - ringed[:, None]) + dark * 1.4 * ringed[:, None])[head]
    # rings around each eye, five or six of them
    ring = np.sin(rad * 4.6 + noise(p, 2.0, 12)[:, 0] * 0.8) * 0.5 + 0.5
    ring = smooth(0.35, 0.75, ring)[:, None]
    dish = np.array((0.30, 0.265, 0.23)) * (1 - ring) + np.array((0.062, 0.049, 0.040)) * ring
    dish = np.where((rad < 1.9)[:, None], np.array((0.06, 0.05, 0.043)), dish)
    # white crescents between the eyes, dark chin, white bow tie, dark rim
    cres = smooth(1.5, 0.5, np.abs(np.abs(fy) - (1.15 + 0.095 * (fz - 0.6) ** 2)))[:, None] * (np.abs(fz - 0.4) < 4.6)[:, None]
    dish = dish * (1 - cres) + np.array((0.74, 0.71, 0.66)) * cres
    chin = (np.abs(fy) < 1.7) & (fz < -4.4)
    dish[chin] = (0.022, 0.018, 0.016)
    rim = smooth(8.7, 9.7, disc)[:, None]
    dish = dish * (1 - rim) + np.array((0.06, 0.045, 0.035)) * rim
    tint[face] = dish[face]
    tie = (~chin) & (fx > -4.0) & (np.abs(fy) < 6.4) & (fz < -7.3) & (fz > -10.6) & (np.abs(fy) > 1.2)
    tint[tie] = (0.76, 0.73, 0.68)
    tint = np.clip(tint * np.exp(r.normal(0, 0.16, (n, 1))), 0.005, 0.9)
    length = np.where(face, 1.7, 3.4) * np.where(leg, 0.6, 1) * r.uniform(0.7, 1.15, n)
    length = np.where(head & ~face, 2.3 * r.uniform(0.7, 1.1, n), length)
    keep = ~(face & (rad < 1.25)) & ~((np.abs(fy) < 0.8) & (fz < 0.6) & (fz > -3.2) & face)
    p, stroke, length, tint, facek = p[keep], stroke[keep], length[keep], tint[keep], face[keep]
    u = np.linspace(0, 1, 5)[None, :, None]
    bend = np.array([0, 0, -0.10])
    pts = p[:, None] + length[:, None, None] * (unit(stroke)[:, None] * u + bend * u**2)
    w = np.where(facek, 0.055, 0.085)[:, None] * np.array([0.7, 1.0, 1.0, 0.75, 0.15])
    strands("plumage", pts, w, tint, fur_material("plume", (0.12, 0.11, 0.10), 0.55, 0.28))
    # eyes: small, yellow, with a black pupil and a dark rim
    iris, pupil, lid = plain("iris", (0.92, 0.62, 0.03), 0.12, 1.0), plain("pupil", (0.004, 0.004, 0.004), 0.06, 1.0), plain("lid", (0.02, 0.016, 0.014), 0.6)
    for s in (1, -1):
        at = HEAD + side * ex * s + up * ez + FACE * front(shape, HEAD + side * ex * s + up * ez)
        sphere(at - FACE * 0.62, 1.42, lid)
        sphere(at - FACE * 0.28, 1.22, iris)
        sphere(at + FACE * 0.50 + side * 0.07 * s, 0.56, pupil)
        sphere(at - FACE * 0.16 + up * 1.06, 1.14, lid, (1, 1, 0.55))
    # the bill
    horn = plain("horn", (0.62, 0.50, 0.22), 0.35, 0.4)
    base = HEAD + up * -0.6 + FACE * (front(shape, HEAD + up * -0.6) - 0.5)
    from render_animals import curve_tube

    vv, ff, *_ = curve_tube([base, base + FACE * 1.7 - up * 0.9, base + FACE * 1.9 - up * 2.5, base + FACE * 1.1 - up * 3.7], 0.95, 0.16, 16, 26)
    solid("bill", vv, ff, horn)
    return v, f


def front(shape, at):
    """how far the surface of the head lies in front of a point"""
    d = np.linspace(0, 16, 400)
    return d[np.argmax(shape((at + d[:, None] * FACE).astype("f4")) > 0)]


def feet():
    from render_animals import curve_tube

    talon = plain("talon", (0.012, 0.011, 0.011), 0.22, 0.6)
    toe_hair, w, tint = [], [], []
    for s in (1, -1):
        ankle = np.array([10.2, 5.7 * s, -18.5])
        for a, up_, L in ((-32, -0.25, 5.6), (2, -0.1, 6.4), (34, -0.25, 5.6), (176, -0.5, 4.0)):
            a = math.radians(a)
            d = unit(np.array([math.cos(a), math.sin(a) * 0.9, up_]))
            line = np.stack([ankle, ankle + d * L * 0.5 + (0, 0, 0.6), ankle + d * L])
            v, f, *_ = curve_tube(line, 1.0, 0.72, 12, 20)
            solid("toe", v, f, plain("toe", (0.36, 0.33, 0.29), 0.9))
            n = 2600
            i = r.integers(0, len(v), n)
            c = line[0] + (line[2] - line[0]) * r.random((n, 1)) * 0
            out = unit(v[i] - (line[0] + d * ((v[i] - line[0]) @ d)[:, None]))
            u = np.linspace(0, 1, 4)[None, :, None]
            toe_hair.append(v[i][:, None] + (out * 0.5 + d * 0.9 + r.normal(0, 0.15, (n, 3)))[:, None] * u * r.uniform(0.7, 1.4, (n, 1, 1)))
            tip = line[2] + d * 0.4
            hook = np.stack([tip - d * 0.6 + (0, 0, 0.1), tip + d * 1.5 + (0, 0, 0.1), tip + d * 2.6 + (0, 0, -1.0), tip + d * 2.8 + (0, 0, -2.4)])
            v, f, *_ = curve_tube(hook, 0.46, 0.07, 12, 24)
            solid("talon", v, f, talon)
    toe_hair = np.vstack(toe_hair)
    n = len(toe_hair)
    strands("toes", toe_hair, np.tile([0.05, 0.06, 0.05, 0.01], (n, 1)), np.array((0.42, 0.38, 0.33)) * np.exp(r.normal(0, 0.2, (n, 1))), fur_material("toefur", (0.2, 0.18, 0.16), 0.5))


def main(folder, width, samples):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    quills, under, over, tail = Plumes(), Plumes(), Plumes(), Plumes()
    for side, raise_ in ((1, 30), (-1, 24)):
        wing(side, raise_, 40, 6, quills, under, over)
    for i in range(12):
        k = (i - 5.5) / 5.5
        a = math.radians(26 * k)
        tail.add(np.array([-18.5, 1.6 * k, -0.6 - 0.12 * abs(i - 5.5)]), (-math.cos(a), math.sin(a), -0.42), (-0.4, 0, 1), 31 - 3.5 * abs(k), 6.2, droop=-0.06, cup=0.1, phase=0.3)
    quills.mesh("quills", barred("quill", (0.50, 0.435, 0.355), (0.058, 0.044, 0.034), BAR, 0.42, 0.07, 1.4))
    tail.mesh("tail", barred("tail", (0.42, 0.38, 0.32), (0.07, 0.055, 0.045), 4.4, 0.5, 0.1, 2.0))
    over.mesh("over", barred("over", (0.30, 0.27, 0.235), (0.055, 0.045, 0.038), 2.9, 0.52, 0.16, 2.6, 0.1))
    under.mesh("under", barred("under", (0.50, 0.445, 0.375), (0.19, 0.152, 0.12), 3.4, 0.26, 0.18, 2.4, 0.2))
    plumage(body_shape())
    feet()

    def lamp(at, size, power, color):
        l = bpy.data.lights.new("l", "AREA")
        l.size, l.energy, l.color = size, power, color
        ob = bpy.data.objects.new("l", l)
        ob.location = at
        d = -np.array(at, "f8")
        ob.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
        bpy.context.collection.objects.link(ob)

    lamp((230, -150, 190), 110, 1.25e6, (1, 0.92, 0.8))
    lamp((200, 190, 20), 190, 4.2e5, (0.78, 0.88, 1))
    lamp((-190, 60, 210), 90, 7e5, (0.84, 0.92, 1))
    lamp((120, 0, -220), 160, 1.6e5, (0.8, 0.95, 0.7))
    w = bpy.data.worlds.new("w")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.5, 0.6, 0.75, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.35
    cam = bpy.data.cameras.new("cam")
    cam.angle = math.radians(17.5)
    ob = bpy.data.objects.new("cam", cam)
    way = unit(np.array([1.0, -0.24, 0.05]))
    aim = np.array([2.0, -2.0, 3.0])
    ob.location = aim + way * 560
    z, x = way, unit(np.cross((0, 0, 1.0), way))
    y = np.cross(z, x)
    from mathutils import Matrix

    ob.rotation_euler = Matrix(np.stack([x, y, z], 1).tolist()).to_euler()
    bpy.context.collection.objects.link(ob)
    sc.camera = ob
    sc.render.resolution_x, sc.render.resolution_y = width, round(width * 0.66)
    sc.render.film_transparent = True
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold = samples, True, 0.02
    c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
    c.max_bounces = 8
    sc.cycles_curves.shape = "RIBBONS"
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.filepath = str(Path(folder) / "owl.png")
    bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    opt = {k: int(args.pop(args.index(k) + 1)) for k in ("--width", "--samples") if k in args}
    args = [a for a in args if a not in ("--width", "--samples")]
    main(args[0], opt.get("--width", 1100), opt.get("--samples", 64))
