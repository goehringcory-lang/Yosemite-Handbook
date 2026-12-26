"""An illustrated mountain meadow in the light of six hours of a June day, made in Blender.

  pip install bpy numpy pillow
  python3 render_meadow.py OUTPUT_FOLDER [hour …] [--width 1800] [--samples 48]

The place is made up. It is not one of the survey's meadows and must not look like one. The camera stands still, only the
light changes, so that the page can lay the pictures side by side: midnight at the left, noon in the middle, midnight at the
right (app/src/owlprey/clock.js). The sky stays clear: the page paints it. Units are meters, the camera looks along +y.
"""

import math
import sys
from pathlib import Path

import bpy
import numpy as np

r = np.random.default_rng(11)
FOV = math.radians(68)
ASPECT = 1800 / 760
# name: sun height and direction (degrees, 0 = straight ahead, minus = left), and how bright the picture is to look
# (the middle brightness of the meadow and the forest, 0.18 is a sunny day)
HOURS = {
    "night": (None, 0, 0.012),
    "twilight": (-4.0, 0, 0.012),
    "lowsun": (2.0, 0, 0.034),
    "morning": (22.0, 75, 0.12),
    "noon": (66.0, 150, 0.16),
    "evening": (22.0, -75, 0.12),
}


def fbm(x, y, seed, octaves=4):
    q = np.random.default_rng(seed)
    out, a = np.zeros(np.broadcast(x, y).shape), 1.0
    for o in range(octaves):
        for _ in range(4):
            t, p = q.uniform(0, 6.283, 2)
            f = 2**o * q.uniform(0.7, 1.3)
            out += a * np.sin(x * math.cos(t) * f + y * math.sin(t) * f + p) / 4
        a *= 0.5
    return out


def hill(x, y):
    """nearly flat meadow; the ground rises under the forest"""
    return 0.35 * fbm(x / 14, y / 14, 3) * np.clip(y / 12, 0, 1) + 0.00016 * np.clip(y - 135, 0, None) ** 1.8


def edge(x):
    """where the forest begins"""
    return 150 + 20 * fbm(x / 42, x * 0, 8, 3) - 0.0035 * x**2


# ---------- materials
def nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    return m, t


def leafy(name, a, b, through, how="INSTANCER"):
    """a leaf that lets some light through; its color lies between a and b"""
    m, t = nodes(name)
    own = t.nodes.new("ShaderNodeAttribute")
    own.attribute_name = "tone"
    own.attribute_type = how
    mix = t.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.inputs[6].default_value = (*a, 1)
    mix.inputs[7].default_value = (*b, 1)
    t.links.new(own.outputs["Fac"], mix.inputs[0])
    d, l = t.nodes.new("ShaderNodeBsdfDiffuse"), t.nodes.new("ShaderNodeBsdfTranslucent")
    s = t.nodes.new("ShaderNodeMixShader")
    s.inputs[0].default_value = through
    o = t.nodes.new("ShaderNodeOutputMaterial")
    for n in (d, l):
        t.links.new(mix.outputs[2], n.inputs[0])
    t.links.new(d.outputs[0], s.inputs[1])
    t.links.new(l.outputs[0], s.inputs[2])
    t.links.new(s.outputs[0], o.inputs[0])
    return m


def flat(name, color, rough=0.9):
    m, t = nodes(name)
    b = t.nodes.new("ShaderNodeBsdfDiffuse")
    b.inputs[0].default_value = (*color, 1)
    o = t.nodes.new("ShaderNodeOutputMaterial")
    t.links.new(b.outputs[0], o.inputs[0])
    return m


def mesh(name, v, f, *mats):
    me = bpy.data.meshes.new(name)
    me.from_pydata(np.asarray(v).tolist(), [], [tuple(q) for q in np.asarray(f).tolist()])
    for m in mats:
        me.materials.append(m)
    return me


def put(me, at=(0, 0, 0), turn=0.0, size=1.0, tone=0.5):
    ob = bpy.data.objects.new(me.name, me)
    ob.location = at
    ob.rotation_euler = (0, 0, turn)
    ob.scale = size if np.ndim(size) else (size, size, size)
    ob["tone"] = float(tone)
    bpy.context.collection.objects.link(ob)
    return ob


# ---------- a conifer: a trunk, rings of branches, and on each branch flat sprays of needles
def conifer(seed, tall, wide, bare, full=1.0):
    q = np.random.default_rng(seed)
    V, F, M = [], [], []
    n = 0

    def add(v, f, m):
        nonlocal n
        V.append(v)
        F.append(f + n)
        M.append(np.full(len(f), m))
        n += len(v)

    # trunk
    z = np.linspace(-0.5, tall, 14)
    rad = 0.0125 * tall * (1 - z.clip(0) / tall) ** 0.9 + 0.02
    a = np.arange(8) / 8 * 2 * np.pi
    v = np.stack([rad[:, None] * np.cos(a), rad[:, None] * np.sin(a), np.repeat(z[:, None], 8, 1)], -1).reshape(-1, 3)
    i = np.arange(14 * 8).reshape(14, 8)
    quads = np.stack([i[:-1], np.roll(i[:-1], -1, 1), np.roll(i[1:], -1, 1), i[1:]], -1).reshape(-1, 4)
    add(v, np.vstack([quads[:, [0, 1, 2]], quads[:, [0, 2, 3]]]), 0)
    h = bare
    top = tall * 0.995
    while h < top:
        t = (h - bare) / (tall - bare)
        reach = wide * (1 - t) ** 0.8 * (0.55 + 0.45 * min(1, t / 0.12)) + 0.12
        for b in range(q.integers(5, 8)):
            L = reach * q.uniform(0.55, 1.15)
            az = q.uniform(0, 6.283)
            drop = -0.32 + 0.75 * t + q.normal(0, 0.1)
            out = np.array([math.cos(az), math.sin(az), 0])
            side = np.array([-math.sin(az), math.cos(az), 0])
            u = np.linspace(0, 1, 4)[:, None]
            line = np.array([0, 0, h]) + out * L * u + np.array([0, 0, 1]) * L * (drop * u + 0.22 * u**2)
            w = (0.012 * L + 0.012) * (1 - 0.8 * u)
            add(np.vstack([line + side * w, line - side * w]), np.array([(k, k + 1, k + 5) for k in range(3)] + [(k, k + 5, k + 4) for k in range(3)]), 0)
            m = max(4, int(L / 0.13 * full))
            s = q.uniform(0.12, 1.0, m)
            lr = q.choice([-1, 1], m)
            at = np.array([0, 0, h]) + out * L * s[:, None] + np.array([0, 0, 1]) * (L * (drop * s + 0.22 * s**2))[:, None]
            ln = (0.42 * L * (1 - s) + 0.2) * q.uniform(0.7, 1.2, m)
            ang = q.uniform(0.45, 1.05, m)
            d = out * np.cos(ang)[:, None] + side * (np.sin(ang) * lr)[:, None]
            d[:, 2] += q.normal(-0.12, 0.16, m)
            d /= np.linalg.norm(d, axis=1, keepdims=True)
            cross = np.cross(d, q.normal(0, 0.45, (m, 3)) + (0, 0, 1.0))
            cross /= np.linalg.norm(cross, axis=1, keepdims=True)
            wd = (0.055 + 0.16 * ln * q.uniform(0.6, 1.1, m))[:, None]
            mid = at + d * (ln * 0.45)[:, None]
            tip = at + d * ln[:, None] + (0, 0, -0.03)
            v = np.stack([at, mid + cross * wd, tip, mid - cross * wd], 1).reshape(-1, 3)
            k = np.arange(m) * 4
            add(v, np.vstack([np.stack([k, k + 1, k + 2], 1), np.stack([k, k + 2, k + 3], 1)]), 1)
        h += q.uniform(0.24, 0.42) * (tall / 28) ** 0.5
    me = mesh(f"tree{seed}", np.vstack(V), np.vstack(F), BARK, NEEDLE)
    me.polygons.foreach_set("material_index", np.concatenate(M).astype("i4"))
    return me


def forest():
    kinds = [conifer(s, h, w, b) for s, h, w, b in [(1, 34, 3.6, 5), (2, 28, 3.2, 2.2), (3, 38, 3.8, 8), (4, 22, 2.9, 0.8), (5, 31, 3.0, 3.4), (6, 14, 2.3, 0.3), (7, 7, 1.5, 0.1), (8, 26, 2.6, 4)]]
    n = 0
    for x, dy, size in zip(r.uniform(-190, 190, 1900), r.exponential(30, 1900), r.triangular(0.5, 0.85, 1.22, 1900)):
        y = edge(x) + dy
        if y > 260 or abs(x) > 24 + y * 0.74:
            continue
        i = r.choice(8, p=(0.17, 0.17, 0.13, 0.13, 0.13, 0.11, 0.05, 0.11)) if dy > 5 else r.choice(8, p=(0.1, 0.13, 0.08, 0.2, 0.09, 0.2, 0.12, 0.08))
        put(kinds[i], (x, y, float(hill(x, y))), r.uniform(0, 6.28), size, np.clip(r.normal(0.45, 0.22), 0, 1))
        n += 1
    # two trees near the camera frame the ends of the day
    for x, y, i, s in ((-56, 84, 0, 0.95), (-64, 92, 2, 0.9), (-49, 88, 3, 0.8), (58, 86, 4, 1.0), (66, 95, 0, 0.95), (49.5, 90, 5, 0.75), (-43, 91, 6, 0.7), (45, 94, 6, 0.8)):
        put(kinds[i], (x, y, float(hill(x, y))), r.uniform(0, 6), s, 0.4)
    return n


def ground():
    x = np.linspace(-200, 200, 330)
    y = np.r_[np.linspace(-6, 60, 170), np.linspace(61, 300, 170)]
    X, Y = np.meshgrid(x, y)
    Z = hill(X, Y)
    i = np.arange(X.size).reshape(X.shape)
    f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    m, t = nodes("ground")
    at = t.nodes.new("ShaderNodeNewGeometry")
    wide, fine = t.nodes.new("ShaderNodeTexNoise"), t.nodes.new("ShaderNodeTexNoise")
    wide.inputs["Scale"].default_value, fine.inputs["Scale"].default_value = 0.055, 2.2
    for n in (wide, fine):
        n.inputs["Detail"].default_value = 5
        t.links.new(at.outputs["Position"], n.inputs["Vector"])
    a = t.nodes.new("ShaderNodeValToRGB")
    a.color_ramp.elements[0].position, a.color_ramp.elements[1].position = 0.36, 0.66
    a.color_ramp.elements[0].color, a.color_ramp.elements[1].color = (0.055, 0.092, 0.02, 1), (0.125, 0.145, 0.042, 1)
    t.links.new(wide.outputs[0], a.inputs[0])
    b = t.nodes.new("ShaderNodeMix")
    b.data_type, b.blend_type = "RGBA", "MULTIPLY"
    b.inputs[0].default_value = 0.75
    c = t.nodes.new("ShaderNodeValToRGB")
    c.color_ramp.elements[0].color, c.color_ramp.elements[1].color = (0.35, 0.35, 0.35, 1), (1.3, 1.3, 1.2, 1)
    t.links.new(fine.outputs[0], c.inputs[0])
    t.links.new(a.outputs[0], b.inputs[6])
    t.links.new(c.outputs[0], b.inputs[7])
    d, o = t.nodes.new("ShaderNodeBsdfDiffuse"), t.nodes.new("ShaderNodeOutputMaterial")
    t.links.new(b.outputs[2], d.inputs[0])
    t.links.new(d.outputs[0], o.inputs[0])
    me = mesh("ground", np.stack([X, Y, Z], -1).reshape(-1, 3), f, m)
    me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
    put(me)


def grass(n, near, far, tall, thick, seed):
    q = np.random.default_rng(seed)
    y = near * (far / near) ** q.random(n)
    x = q.uniform(-1, 1, n) * (y * math.tan(FOV / 2) * 1.12 + 1.5)
    keep = y < edge(x) - 2
    x, y = x[keep], y[keep]
    n = len(x)
    clump = 0.6 + 0.5 * fbm(x / 1.7, y / 1.7, 31, 3) + 0.35 * fbm(x / 9, y / 9, 32, 2)
    h = tall * np.clip(clump, 0.25, 1.6) * q.uniform(0.6, 1.25, n)
    lean = q.normal(0, 0.24, (n, 2)) + (0.10, 0.02)
    u = np.linspace(0, 1, 4)
    pts = np.empty((n, 4, 3), "f4")
    pts[..., 0] = x[:, None] + lean[:, :1] * h[:, None] * u**1.8
    pts[..., 1] = y[:, None] + lean[:, 1:] * h[:, None] * u**1.8
    pts[..., 2] = hill(x, y)[:, None] + h[:, None] * u * (1 - 0.12 * u)
    cu = bpy.data.hair_curves.new("grass")
    cu.add_curves([4] * n)
    cu.attributes["position"].data.foreach_set("vector", pts.ravel())
    rad = cu.attributes.get("radius") or cu.attributes.new("radius", "FLOAT", "POINT")
    w = thick * (y / near) ** 0.62 * q.uniform(0.6, 1.2, n)
    rad.data.foreach_set("value", (w[:, None] * np.array([0.8, 1, 0.75, 0.1])).astype("f4").ravel())
    tone = cu.attributes.new("tone", "FLOAT", "CURVE")
    tone.data.foreach_set("value", np.clip(0.45 + 0.35 * fbm(x / 7, y / 7, 33, 3) + q.normal(0, 0.2, n), 0, 1).astype("f4"))
    cu.materials.append(GRASS)
    bpy.context.collection.objects.link(bpy.data.objects.new("grass", cu))


# ---------- the light of an hour
def light(hour):
    height, way, _ = HOURS[hour]
    sc = bpy.context.scene
    for ob in [o for o in sc.objects if o.type == "LIGHT"]:
        bpy.data.objects.remove(ob)
    w = bpy.data.worlds.new(hour)
    w.use_nodes = True
    sc.world = w
    t = w.node_tree
    t.nodes.clear()
    back, out = t.nodes.new("ShaderNodeBackground"), t.nodes.new("ShaderNodeOutputWorld")
    t.links.new(back.outputs[0], out.inputs[0])
    if height is None:
        # a clear night with a moon behind the camera
        geo, sep, ramp = t.nodes.new("ShaderNodeTexCoord"), t.nodes.new("ShaderNodeSeparateXYZ"), t.nodes.new("ShaderNodeValToRGB")
        t.links.new(geo.outputs["Generated"], sep.inputs[0])
        t.links.new(sep.outputs[2], ramp.inputs[0])
        e = ramp.color_ramp.elements
        e[0].color, e[1].color = (0.034, 0.062, 0.128, 1), (0.0055, 0.012, 0.040, 1)
        e[1].position = 0.42
        t.links.new(ramp.outputs[0], back.inputs[0])
        moon = bpy.data.lights.new("moon", "SUN")
        moon.energy, moon.color, moon.angle = 0.30, (0.50, 0.72, 1), math.radians(0.6)
        ob = bpy.data.objects.new("moon", moon)
        ob.rotation_euler = (math.radians(50), 0, math.radians(-38))
        bpy.context.collection.objects.link(ob)
        return
    sky = t.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "MULTIPLE_SCATTERING"
    sky.sun_disc = height > 0
    sky.sun_elevation = math.radians(height)
    sky.sun_rotation = math.radians(way)
    sky.altitude = 1600
    sky.air_density, sky.aerosol_density, sky.ozone_density = 1.0, 1.0, 1.6
    t.links.new(sky.outputs[0], back.inputs[0])


def expose(goal):
    """a tiny first picture tells how bright the ground and the trees are, and sets the exposure"""
    sc = bpy.context.scene
    keep = sc.render.resolution_percentage, sc.cycles.samples, sc.render.filepath, sc.render.image_settings.file_format
    look = sc.view_settings.view_transform, sc.view_settings.look
    sc.render.resolution_percentage = max(1, round(100 * 240 / sc.render.resolution_x))
    sc.cycles.samples = 12
    sc.render.image_settings.file_format = "OPEN_EXR"
    sc.render.filepath = keep[2] + ".first"
    bpy.ops.render.render(write_still=True)
    path = Path(keep[2] + ".first.exr")
    im = bpy.data.images.load(str(path))
    a = np.array(im.pixels[:], "f4").reshape(im.size[1], im.size[0], 4)[: int(im.size[1] * 0.6), :, :3]
    bpy.data.images.remove(im)
    path.unlink()
    grey = np.exp(np.log(a @ (0.2126, 0.7152, 0.0722) + 1e-6).mean())
    sc.render.resolution_percentage, sc.cycles.samples, sc.render.filepath, sc.render.image_settings.file_format = keep
    sc.view_settings.view_transform, sc.view_settings.look = look
    sc.view_settings.exposure = math.log2(goal / grey)


def main(folder, hours, width, samples):
    global BARK, NEEDLE, GRASS
    bpy.ops.wm.read_factory_settings(use_empty=True)
    BARK = flat("bark", (0.11, 0.066, 0.043))
    NEEDLE = leafy("needle", (0.03, 0.062, 0.02), (0.085, 0.125, 0.035), 0.25, "INSTANCER")
    GRASS = leafy("grass", (0.075, 0.14, 0.022), (0.24, 0.27, 0.065), 0.42, "GEOMETRY")
    print(forest(), "trees")
    ground()
    grass(260000, 3.2, 26, 0.3, 0.0022, 1)
    grass(300000, 20, 172, 0.36, 0.009, 2)
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("cam")
    cam.angle = FOV
    cam.shift_y = 0.052
    cam.clip_end = 3000
    ob = bpy.data.objects.new("cam", cam)
    ob.location = (0, 0, 1.75)
    ob.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.collection.objects.link(ob)
    sc.camera = ob
    sc.render.resolution_x, sc.render.resolution_y = width, round(width / ASPECT)
    sc.render.engine = "CYCLES"
    c = sc.cycles
    c.samples, c.use_adaptive_sampling, c.adaptive_threshold = samples, True, 0.03
    c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
    c.max_bounces, c.diffuse_bounces, c.transmission_bounces = 5, 3, 3
    sc.cycles_curves.shape = "RIBBONS"
    sc.render.use_persistent_data = True
    sc.view_settings.view_transform = "AgX"
    sc.view_settings.look = "AgX - Medium High Contrast"
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.film_transparent = True
    for hour in hours:
        light(hour)
        sc.render.filepath = str(Path(folder) / hour)
        sc.view_settings.exposure = 0
        expose(HOURS[hour][2])
        print(hour, "exposure", round(sc.view_settings.exposure, 2))
        bpy.ops.render.render(write_still=True)


if __name__ == "__main__":
    args = sys.argv[1:]
    opt = {}
    for k in ("--width", "--samples"):
        if k in args:
            i = args.index(k)
            opt[k] = int(args[i + 1])
            del args[i : i + 2]
    main(args[0], args[1:] or list(HOURS), opt.get("--width", 1800), opt.get("--samples", 64))
