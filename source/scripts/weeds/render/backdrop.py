"""The view from Sentinel Meadow to Half Dome, the backdrop for the meadow of one summer's weeds.

    python backdrop.py <folder with the ground> <start of the file names> [width] [samples] [sun sky far]

It makes three pictures: "sun" with only the low evening sun, "sky" with only the light of the sky, and "far" with distances.
pack_backdrop.py mixes them. The ground (near5, wall2, color10, trees4 as .npy) comes from scripts/gov/valley_ground.py: heights
from the USGS laser scan of 2019, colors from Sentinel-2 on July 6, 2025, and trees from the canopy map of Meta and the World
Resources Institute. One unit is one kilometer, x points east, y north, z up. Rendering takes about five minutes on four cores.
"""

import math
import sys
import time

import bpy
import numpy as np
from mathutils import Vector
from scipy import ndimage as nd

GROUND, OUT = sys.argv[1:3]
WIDTH = int(sys.argv[3]) if len(sys.argv) > 3 else 2560
SAMPLES = int(sys.argv[4]) if len(sys.argv) > 4 else 64
PASSES = sys.argv[5:] or ["sun", "sky", "far"]  # far comes last, because it changes the materials

EAST, NORTH, EYE = 270320.0, 4179900.0, 8.0  # UTM zone 11, and the height of the camera above the meadow in meters
LOOK = math.radians(80.5)  # straight at Half Dome
SIDE, TOP, FOOT = 1.25, 0.33, 0.04  # how far the picture reaches to the sides, up, and down, for a distance of 1
SUN = (292, 8.7)  # direction and height of the sun in degrees on July 4, 1998, at 7:30 pm
# corners (west, north) of the grids
NX, NY = 261000.0, 4189000.0
WX, WY = 264000.0, 4182400.0
SX, SY = 256500.0, 4199990.0

T0 = time.time()
rng = np.random.default_rng(7)


def say(*a):
    print(*a, f"{time.time() - T0:.0f} s", flush=True)


near = np.load(f"{GROUND}/near5.npy")
wall = np.load(f"{GROUND}/wall2.npy")
sat = np.load(f"{GROUND}/color10.npy")
canopy = np.load(f"{GROUND}/trees4.npy").astype("f4")
LEVEL = float(near[int((NY - NORTH) / 5), int((EAST - NX) / 5)])


def at(grid, e, n, x0, y0, cell, order=1):
    return nd.map_coordinates(grid, [(y0 - n) / cell - 0.5, (e - x0) / cell - 0.5], order=order, mode="nearest")


def seen(e, n, margin):
    """Is it in front of the camera?"""
    ahead = (e - EAST) * math.sin(LOOK) + (n - NORTH) * math.cos(LOOK)
    aside = (e - EAST) * math.cos(LOOK) - (n - NORTH) * math.sin(LOOK)
    return (ahead > -margin) & (np.abs(aside) < ahead * SIDE + margin)


def curve(e, n):
    return ((e - EAST) ** 2 + (n - NORTH) ** 2) / 2 / 6371000 * 0.87


# ---------- the ground in blocks of 320 m: squares of 2 m on the walls, 5 m elsewhere, wider far away and out of sight
gy, gx = np.gradient(near, 5.0)
slope = np.hypot(gx, gy)
flat = np.clip((1.1 - nd.maximum_filter(slope, 3)) / 0.5, 0, 1)
points, quads, normals, total = [], [], [], 0


def add(e, n, z, cell):
    """One block with its own normals, and a skirt that hides the seams."""
    global total
    a, b = np.gradient(z, cell)
    up = np.stack([-b, a, np.ones_like(z)], -1)
    up /= np.linalg.norm(up, axis=-1, keepdims=True)
    up, z, e, n = up[1:-1, 1:-1], z[1:-1, 1:-1], e[1:-1], n[1:-1]
    h, w = z.shape
    xx, yy = np.meshgrid(e, n)
    z = np.pad(z - curve(xx, yy), 1, mode="edge")
    z[[0, -1]] -= cell * 5
    z[1:-1, [0, -1]] -= cell * 5
    xx, yy = np.pad(xx, 1, mode="edge"), np.pad(yy, 1, mode="edge")
    points.append((np.stack([xx - EAST, yy - NORTH, z - LEVEL], -1) / 1000).reshape(-1, 3).astype("f4"))
    normals.append(np.pad(up, ((1, 1), (1, 1), (0, 0)), mode="edge").reshape(-1, 3).astype("f4"))
    v = np.arange((h + 2) * (w + 2)).reshape(h + 2, w + 2) + total
    quads.append(np.stack([v[1:, :-1], v[1:, 1:], v[:-1, 1:], v[:-1, :-1]], -1).reshape(-1, 4).astype("i4"))
    total += (h + 2) * (w + 2)


B = 64
for j in range(0, near.shape[0] - B - 9, B):
    for i in range(0, near.shape[1] - B - 9, B):
        e0, n0 = NX + (i + B / 2) * 5, NY - (j + B / 2) * 5
        far = math.hypot(e0 - EAST, n0 - NORTH) / 1000
        inside = bool(seen(e0, n0, 500))
        jw, iw = (WY - (NY - j * 5)) / 2, (NX + i * 5 - WX) / 2
        fits = jw >= 3 and iw >= 3 and jw + 168 < wall.shape[0] and iw + 168 < wall.shape[1]
        if inside and far < 8 and fits and np.percentile(slope[j : j + B, i : i + B], 97) > 1.4:
            jj, ii = np.arange(-1, 162) + jw + 0.75, np.arange(-1, 162) + iw + 0.75
            part = wall[int(jw) - 2 : int(jw) + 166, int(iw) - 2 : int(iw) + 166]
            z2 = nd.map_coordinates(
                part, np.meshgrid(jj - int(jw) + 2, ii - int(iw) + 2, indexing="ij"), order=1, mode="nearest"
            )
            e, n = WX + (ii + 0.5) * 2, WY - (jj + 0.5) * 2
            ee, nn = np.meshgrid(e, n)
            k = at(flat, ee, nn, NX, NY, 5.0)  # on flat ground both grids meet
            add(e, n, (z2 * (1 - k) + at(near, ee, nn, NX, NY, 5.0) * k).astype("f4"), 2.0)
            continue
        s = (1 if far < 7 else 2) if inside else 8
        jj = (j + np.arange(-s, B + 2 * s, s) + s // 2).clip(0, near.shape[0] - 1)
        ii = (i + np.arange(-s, B + 2 * s, s) + s // 2).clip(0, near.shape[1] - 1)
        add(NX + (ii + 0.5) * 5, NY - (jj + 0.5) * 5, near[np.ix_(jj, ii)], 5.0 * s)
points, quads, normals = np.concatenate(points), np.concatenate(quads), np.concatenate(normals)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
mesh = bpy.data.meshes.new("ground")
mesh.vertices.add(len(points))
mesh.vertices.foreach_set("co", points.ravel())
mesh.loops.add(quads.size)
mesh.loops.foreach_set("vertex_index", quads.ravel())
mesh.polygons.add(len(quads))
mesh.polygons.foreach_set("loop_start", np.arange(0, quads.size, 4, dtype="i4"))
mesh.polygons.foreach_set("use_smooth", np.ones(len(quads), bool))
mesh.update(calc_edges=True)
mesh.normals_split_custom_set_from_vertices(normals)
land = bpy.data.objects.new("ground", mesh)
scene.collection.objects.link(land)
say("ground", len(points), "points, level", LEVEL)
del points, quads, normals

# ---------- the camera looks level; the picture is moved up, so that trees and walls stay upright
lens = bpy.data.cameras.new("camera")
camera = bpy.data.objects.new("camera", lens)
scene.collection.objects.link(camera)
scene.camera = camera
lens.sensor_width = 36
lens.lens = 18 / SIDE
lens.shift_y = (TOP - FOOT) / 2 / (2 * SIDE)
lens.clip_start, lens.clip_end = 0.01, 200
camera.location = (0, 0, EYE / 1000)
camera.rotation_euler = Vector((math.sin(LOOK), math.cos(LOOK), 0)).to_track_quat("-Z", "Y").to_euler()

# ---------- the trees: one at every top of the canopy map that the camera can see
tops = (canopy == nd.maximum_filter(canopy, 3)) & (canopy >= 4) | (canopy >= 3) & (rng.random(canopy.shape) < 0.42)
jj, ii = np.nonzero(tops)
e = NX + (ii + 0.5 + rng.uniform(-0.4, 0.4, len(ii))) * 4
n = NY - (jj + 0.5 + rng.uniform(-0.4, 0.4, len(jj))) * 4
tall = canopy[jj, ii]
# The canopy map is empty on some steep north slopes that lie in shadow. Where the satellite sees green there, trees are added
red, infra = sat[..., 0].astype("f4"), sat[..., 3].astype("f4")
green = (infra - red) / (infra + red + 1)
count = 1500000
e2, n2 = rng.uniform(EAST, EAST + 9000, count), rng.uniform(NORTH - 9000, NORTH + 6000, count)
bare = at(nd.maximum_filter(canopy, 7), e2, n2, NX, NY, 4.0, 0) < 3
bare &= (at(green, e2, n2, SX, SY, 10.0) > 0.40) & (at(near, e2, n2, NX, NY, 5.0) > LEVEL + 50)
e, n, tall = np.r_[e, e2[bare]], np.r_[n, n2[bare]], np.r_[tall, rng.uniform(6, 22, bare.sum()).astype("f4")]
far = np.hypot(e - EAST, n - NORTH)
keep = seen(e, n, 60) & (far > 130) & (far < 11000) & (rng.random(len(far)) < np.minimum(1, (5000 / far) ** 1.5))
keep &= at(slope, e, n, NX, NY, 5.0) < 1.9
e, n, tall, far = e[keep], n[keep], tall[keep], far[keep]
z = at(near, e, n, NX, NY, 5.0)
# leave out what stands behind a ridge
turns = np.linspace(-0.95, 0.95, 2400)
steps = np.exp(np.linspace(math.log(60), math.log(12000), 2400))
ridge = np.empty((2400, 2400), "f4")
for i, a in enumerate(turns):
    ways = EAST + steps * math.sin(LOOK + a), NORTH + steps * math.cos(LOOK + a)
    ridge[i] = np.maximum.accumulate((at(near, *ways, NX, NY, 5.0) - LEVEL - EYE) / steps)
a = np.arctan2(e - EAST, n - NORTH) - LOOK
ia = ((a + 0.95) / 1.9 * 2400).astype(int).clip(0, 2399)
ir = ((np.log(far) - math.log(60)) / (math.log(12000) - math.log(60)) * 2400).astype(int).clip(3, 2399) - 3
high = (tall * 1.12 + 5 + rng.normal(0, 2.5, len(tall))).clip(5, 60) * np.maximum(1, far / 6000) ** 0.7
keep = (z + high - LEVEL - EYE) / far > ridge[ia, ir] - 0.0006
e, n, high, far, z = e[keep], n[keep], high[keep], far[keep], z[keep]
say(len(e), "trees, heights", np.percentile(high, [5, 50, 95]).round())


def shader(name):
    """A material without nodes, and short names for making some."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()

    def node(kind, inputs=(), **settings):
        o = t.nodes.new("ShaderNode" + kind)
        for k, v in settings.items():
            setattr(o, k, v)
        for k, v in dict(inputs).items():
            if hasattr(v, "is_output"):
                t.links.new(v, o.inputs[k])
            else:
                o.inputs[k].default_value = v
        return o

    def math_(what, *values):
        return node("Math", {i: v for i, v in enumerate(values)}, operation=what).outputs[0]

    def mix(k, a, b):
        full = lambda c: c if hasattr(c, "is_output") else (*c, 1)
        return node("Mix", {0: k, 6: full(a), 7: full(b)}, data_type="RGBA", clamp_factor=True).outputs[2]

    return m, node, math_, mix


LEAF, node, math_, mix = shader("leaf")
tint = node("Attribute", attribute_name="tint", attribute_type="INSTANCER").outputs["Color"]
shade = node("Attribute", attribute_name="shade", attribute_type="GEOMETRY").outputs["Color"]
color = node("VectorMath", {0: tint, 1: shade}, operation="MULTIPLY").outputs[0]
both = node(
    "MixShader",
    {0: 0.18, 1: node("BsdfDiffuse", {0: color}).outputs[0], 2: node("BsdfTranslucent", {0: color}).outputs[0]},
)
node("OutputMaterial", {0: both.outputs[0]})


def tree(name, seed, slim, rings=26, points=11, foot=0.08):
    """A conifer of height 1: rings of drooping branches with ragged edges."""
    r = np.random.default_rng(seed)
    v, f, light = [], [], []
    for k in range(rings):
        t = k / rings
        base = foot + (0.97 - foot) * t
        reach = slim * (1 - t) ** 0.85 * r.uniform(0.7, 1.2) + 0.004
        turn, c, lift = r.uniform(0, 6.28), len(v), 0.055 * (1 - 0.45 * t)
        v.append((0, 0, min(1.0, base + lift)))
        light.append(0.5 + 0.5 * t)
        for s in range(2 * points):
            tip = s % 2 == 0
            q = reach * (r.uniform(0.7, 1.25) if tip else r.uniform(0.3, 0.5))
            a = turn + s * math.pi / points + r.uniform(-0.12, 0.12)
            v.append(
                (q * math.cos(a), q * math.sin(a), base - (0.030 * (1 - t) * r.uniform(0.4, 1.4) if tip else -0.008))
            )
            light.append((0.95 if tip else 0.40) + 0.25 * t)
        f += [(c, c + 1 + s, c + 1 + (s + 1) % (2 * points)) for s in range(2 * points)]
    c = len(v)
    v += [(0.011 * math.cos(a), 0.011 * math.sin(a), h) for h in (-0.06, 0.4) for a in (0, 2.1, 4.2)]
    light += [0.45] * 6
    for s in range(3):
        o = (s + 1) % 3
        f += [(c + s, c + o, c + 3 + s), (c + o, c + 3 + o, c + 3 + s)]
    m = bpy.data.meshes.new(name)
    m.from_pydata(v, [], f)
    m.color_attributes.new("shade", "FLOAT_COLOR", "POINT").data.foreach_set(
        "color", np.repeat(np.array(light, "f4"), 4)
    )
    m.materials.append(LEAF)
    return bpy.data.objects.new(name, m)


kinds = bpy.data.collections.new("kinds")
SLIM = (0.13, 0.15, 0.17, 0.145, 0.19, 0.12, 0.16, 0.14)
for i, slim in enumerate(SLIM):
    kinds.objects.link(tree(f"tree{i}", 20 + i, slim, foot=(0.08, 0.2, 0.3, 0.12)[i % 4]))
spots = bpy.data.meshes.new("spots")
spots.vertices.add(len(e))
spots.vertices.foreach_set(
    "co", (np.stack([e - EAST, n - NORTH, z - curve(e, n) - LEVEL], -1) / 1000).astype("f4").ravel()
)


def give(name, kind, values):
    key = {"FLOAT_VECTOR": "vector", "FLOAT_COLOR": "color"}.get(kind, "value")
    spots.attributes.new(name, kind, "POINT").data.foreach_set(key, values.ravel())


count = len(e)
wide = high * rng.uniform(0.85, 1.25, count) * np.maximum(1, 22 / high) ** 0.4
lean = rng.normal(0, 0.02, count), rng.normal(0, 0.02, count), rng.uniform(0, 6.28, count)
give("size", "FLOAT_VECTOR", (np.stack([wide, wide, high], -1) / 1000).astype("f4"))
give("turn", "FLOAT_VECTOR", np.stack(lean, -1).astype("f4"))
give("kind", "INT", rng.integers(0, len(SLIM), count).astype("i4"))
ground = np.stack([at(sat[..., c].astype("f4"), e, n, SX, SY, 10.0) for c in range(3)], -1) / 1e4
u = rng.random((count, 1))
leaf = np.array([0.030, 0.050, 0.020]) * (1 - u) + np.array([0.062, 0.082, 0.034]) * u
leaf = np.where(rng.random((count, 1)) < 0.02, [0.17, 0.14, 0.11], leaf * 0.7 + ground.clip(0, 0.16) * 0.42)
give(
    "tint",
    "FLOAT_COLOR",
    np.concatenate([leaf * rng.uniform(0.8, 1.2, (count, 1)), np.ones((count, 1))], -1).astype("f4"),
)
forest = bpy.data.objects.new("forest", spots)
scene.collection.objects.link(forest)
g = bpy.data.node_groups.new("forest", "GeometryNodeTree")
for way in ("INPUT", "OUTPUT"):
    g.interface.new_socket("Geometry", in_out=way, socket_type="NodeSocketGeometry")
put = g.nodes.new("GeometryNodeInstanceOnPoints")
info = g.nodes.new("GeometryNodeCollectionInfo")
info.inputs["Collection"].default_value = kinds
info.inputs["Separate Children"].default_value = True
info.inputs["Reset Children"].default_value = True
put.inputs["Pick Instance"].default_value = True


def named(name, kind):
    q = g.nodes.new("GeometryNodeInputNamedAttribute")
    q.data_type = kind
    q.inputs["Name"].default_value = name
    return next(s for s in q.outputs if s.enabled and s.name == "Attribute")


for a, b in [
    (g.nodes.new("NodeGroupInput").outputs[0], put.inputs["Points"]),
    (info.outputs[0], put.inputs["Instance"]),
    (named("kind", "INT"), put.inputs["Instance Index"]),
    (named("size", "FLOAT_VECTOR"), put.inputs["Scale"]),
    (named("turn", "FLOAT_VECTOR"), put.inputs["Rotation"]),
    (put.outputs[0], g.nodes.new("NodeGroupOutput").inputs[0]),
]:
    g.links.new(a, b)
forest.modifiers.new("forest", "NODES").node_group = g
say("forest")


# ---------- the color of the ground: satellite color where it is flat, granite with streaks on the walls
def image(name, a):
    h, w = a.shape[:2]
    im = bpy.data.images.new(name, w, h, float_buffer=False, is_data=True)
    b = np.ones((h, w, 4), "f4")
    b[..., :3] = a
    im.pixels.foreach_set(b[::-1].ravel())
    im.update()
    return im


COLOR = image("color", np.sqrt((sat[..., :3] / 1e4 * 2.0).clip(0, 1)))
PLANTS = image("plants", np.repeat(green.clip(0, 1)[..., None], 3, -1))
ROCK, node, math_, mix = shader("rock")
geo = node("NewGeometry")
xyz = node("SeparateXYZ", {0: geo.outputs["Position"]})


def picture(im):
    x = math_("MULTIPLY_ADD", xyz.outputs[0], 1 / 52.5, (EAST - SX) / 52500)
    y = math_("MULTIPLY_ADD", xyz.outputs[1], 1 / 34.99, (NORTH - (SY - 34990)) / 34990)
    return node(
        "TexImage",
        {0: node("CombineXYZ", {0: x, 1: y}).outputs[0]},
        image=im,
        extension="EXTEND",
        interpolation="Cubic",
    ).outputs[0]


def noise(scale, detail=6, stretch=(1, 1, 1), rough=0.6):
    where = node("Mapping", {0: geo.outputs["Position"], "Scale": stretch}).outputs[0]
    return node("TexNoise", {"Vector": where, "Scale": scale, "Detail": detail, "Roughness": rough}).outputs[0]


def ramp(v, a, b):
    return node("MapRange", {0: v, 1: a, 2: b}, clamp=True, interpolation_type="SMOOTHSTEP").outputs[0]


def part(k, v):
    return math_("MULTIPLY", v, k)


root = picture(COLOR)
base = node("VectorMath", {0: root, 1: root}, operation="MULTIPLY").outputs[0]
steep = math_("SUBTRACT", 1.0, ramp(node("SeparateXYZ", {0: geo.outputs["Normal"]}).outputs[2], 0.40, 0.72))
streak = noise(16, 7, (1, 1, 0.075), 0.66)
fine = noise(70, 5, (1, 1, 0.16), 0.62)
granite = mix(ramp(streak, 0.33, 0.62), (0.25, 0.235, 0.22), (0.60, 0.565, 0.51))
granite = mix(part(0.55, ramp(fine, 0.56, 0.42)), granite, (0.20, 0.19, 0.185))
granite = mix(part(0.42, ramp(noise(4.5, 7, (1, 1, 0.5)), 0.50, 0.68)), granite, (0.52, 0.41, 0.29))
granite = mix(part(0.35, ramp(noise(9, 8), 0.55, 0.70)), granite, (0.22, 0.22, 0.22))
soil = mix(ramp(picture(PLANTS), 0.30, 0.55), base, mix(0.62, base, (0.050, 0.058, 0.026)))
soil = mix(part(0.55, ramp(noise(110, 6, rough=0.7), 0.46, 0.62)), soil, mix(0.8, soil, (0.045, 0.045, 0.038)))
bump = math_("ADD", streak, math_("ADD", part(0.35, fine), part(0.7, noise(38, 9, (1, 1, 0.5), 0.68))))
normal = node("Bump", {"Strength": 0.9, "Distance": 0.012, "Height": bump}).outputs[0]
node(
    "OutputMaterial",
    {0: node("BsdfDiffuse", {0: mix(part(0.92, steep), soil, granite), "Roughness": 0.5, "Normal": normal}).outputs[0]},
)
land.data.materials.append(ROCK)

FAR, node, math_, mix = shader("far")
glow = node("Emission", {0: math_("POWER", math_("DIVIDE", node("CameraData").outputs["View Distance"], 64.0), 0.5)})
node("OutputMaterial", {0: glow.outputs[0]})
FAR.cycles.emission_sampling = "NONE"  # else every triangle becomes a lamp, and the memory runs out

# ---------- the light, and the three pictures
world = bpy.data.worlds.new("world")
scene.world = world
world.use_nodes = True
back = world.node_tree.nodes["Background"]
back.inputs[0].default_value = (1, 1, 1, 1)
lamp = bpy.data.lights.new("sun", "SUN")
lamp.angle = 0.02
sun = bpy.data.objects.new("sun", lamp)
scene.collection.objects.link(sun)
turn, rise = (math.radians(v) for v in SUN)
sun.rotation_euler = (
    Vector((math.sin(turn) * math.cos(rise), math.cos(turn) * math.cos(rise), math.sin(rise)))
    .to_track_quat("Z", "Y")
    .to_euler()
)
r = scene.render
r.engine = "CYCLES"
r.resolution_x, r.resolution_y = WIDTH, round(WIDTH * (TOP + FOOT) / (2 * SIDE))
r.film_transparent = True
r.image_settings.file_format, r.image_settings.color_mode, r.image_settings.color_depth = "PNG", "RGBA", "16"
c = scene.cycles
c.device = "CPU"
c.use_adaptive_sampling, c.adaptive_threshold = True, 0.02
c.max_bounces, c.transparent_max_bounces = 3, 4
scene.view_settings.view_transform = "Raw"
for k in PASSES:
    if k == "far":
        for o in [land, *kinds.objects]:
            o.data.materials[0] = FAR
    lamp.energy = math.pi if k == "sun" else 0
    back.inputs[1].default_value = 1.0 if k == "sky" else 0
    c.samples = 24 if k == "far" else SAMPLES
    c.use_denoising = k != "far"
    r.use_persistent_data = k != "far"
    r.filepath = f"{OUT}_{k}.png"
    bpy.ops.render.render(write_still=True)
    say(k)
