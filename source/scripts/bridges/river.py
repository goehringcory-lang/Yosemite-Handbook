"""How a bridge squeezes a river: the arch of Stoneman Bridge, seen from upstream, in rivers of different natural widths.

usage: python river.py geometry.json OUTDIR STATES WIDTH SAMPLES      e.g. river.py geometry.json out s48,none 1500 32
States: h12, a25, c40, s48 (the share of the natural channel that the bridge and its banks take away) and none (the last
river without its bridge). For each one river_X.png, the picture, and water_X.png, white where the water can be seen.
river.json: the matrix that takes a place on the water (feet across, feet downstream) to a place in the picture.
Uses the measures, materials, and shapes of bridge.py, which lies beside this file. Lengths in feet: x across the river,
y downstream, z up from the water.
"""

import json
import math
import random
import sys
from pathlib import Path

import bpy  # first: it brings bmesh and mathutils
import bmesh
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

geo = json.load(open(sys.argv[1]))
OUT, STATES, W, SAMPLES = sys.argv[2], sys.argv[3].split(","), int(sys.argv[4]), int(sys.argv[5])
CODE = (Path(__file__).resolve().parent / "bridge.py").read_text()
OPEN = 36.3  # half the opening of the arch at the water
SHARE = {"h12": 0.12, "a25": 0.25, "c40": 0.40, "s48": 0.48, "none": 0.48}


def chunk(start, end):
    return compile(CODE[CODE.index(start) : CODE.index(end)], "bridge.py", "exec")


def ease(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


for state in STATES:
    random.seed(7)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    exec(chunk("# ---------- measures", "# ground: a block"))
    wide = OPEN / (1 - SHARE[state])  # half the natural width
    bridge = state != "none"

    def bank(y):
        """half the width of the water at y"""
        if not bridge:
            return wide
        if y < 0:
            return OPEN + (wide - OPEN) * ease((-y - 23) / 34)
        return OPEN + (wide - OPEN) * ease((y - 24) / 62)

    def height(x, y):
        """the land and the bed of the river"""
        wave = 2.2 * math.sin(y * 0.045 + (1 if x > 0 else 3)) + 1.1 * math.sin(y * 0.13 + (2 if x > 0 else 0))
        b = bank(y) + wave * min(1, max(0, abs(y) - 26) / 20)
        d = abs(x) - b
        if d < 0:
            u = min(1, -d / 26)
            z = -6.2 * u**0.62
            if bridge:  # fast water digs a hole below the arch; a bar of gravel where the river is too wide
                dig = math.exp(-(((x) / 25) ** 2) - ((y - 58) / 27) ** 2)
                z -= 11 * dig * (0.35 + 1.35 * SHARE[state])
                if state == "s48":
                    z += 7.6 * math.exp(-(((x + 25 + 0.12 * (y + 66)) / 13) ** 2) - ((y + 70) / 30) ** 2)
            return z
        rough = (
            0.5 * math.sin(x * 0.11 + y * 0.07) + 0.35 * math.sin(x * 0.23 - y * 0.19 + 2) + 0.2 * math.sin(x * 0.51 + y * 0.43)
        )
        z = 4.9 * ease(d / 7.5) + rough * ease(d / 10)
        if bridge:  # the bank that carries the road
            top = float(np.interp(abs(x), [36, 46, 66, 78, 88, 97, 104, 200], [0.9, 2.2, 3.1, 7.2, 10.6, 13.5, 16.9, 15.2]))
            side = ease((44 - abs(y)) / 23)
            z = z * (1 - side) + max(z, top) * side
        return z

    exec(chunk("LEAF = mat(", "def shrub("))
    # ---------- land and water
    xs, ys = np.linspace(-210, 210, 281), np.linspace(-120, 330, 301)
    n = len(xs)
    Z = np.array([[height(x, y) for x in xs] for y in ys])
    me = bpy.data.meshes.new("land")
    me.from_pydata(
        [(x, y, Z[j][i]) for j, y in enumerate(ys) for i, x in enumerate(xs)],
        [],
        [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(len(ys) - 1) for i in range(n - 1)],
    )
    land = bpy.data.objects.new("land", me)
    scene.collection.objects.link(land)
    me.materials.append(GRASS)
    me.materials.append(BED)
    for q in me.polygons:
        c = q.center
        q.material_index = 1 if max(me.vertices[v].co.z for v in q.vertices) < 1.7 or abs(c.x) < bank(c.y) - 6 else 0
    # patches of dry and green meadow
    t = GRASS.node_tree
    b = t.nodes["Principled BSDF"]
    fine = b.inputs["Base Color"].links[0].from_socket
    co_, big = t.nodes.new("ShaderNodeTexCoord"), t.nodes.new("ShaderNodeTexNoise")
    big.inputs["Scale"].default_value, big.inputs["Detail"].default_value = 0.022, 5
    t.links.new(co_.outputs["Object"], big.inputs["Vector"])
    ramp, mix = t.nodes.new("ShaderNodeValToRGB"), t.nodes.new("ShaderNodeMix")
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.36, 0.64
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (0.62, 0.78, 0.55, 1), (1.18, 1.10, 0.82, 1)
    t.links.new(big.outputs["Fac"], ramp.inputs["Fac"])
    mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
    mix.inputs["Factor"].default_value = 1
    t.links.new(fine, mix.inputs[6])
    t.links.new(ramp.outputs["Color"], mix.inputs[7])
    t.links.new(mix.outputs[2], b.inputs["Base Color"])
    me.shade_smooth()
    pool = bpy.data.meshes.new("water")
    pool.from_pydata(
        [(x, y, 0) for y in ys for x in xs],
        [],
        [[j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i] for j in range(len(ys) - 1) for i in range(n - 1)],
    )
    river = bpy.data.objects.new("water", pool)
    scene.collection.objects.link(river)
    tint = pool.color_attributes.new("col", "FLOAT_COLOR", "POINT")
    deep = [
        (0.0, (0.21, 0.25, 0.19)),
        (2.0, (0.10, 0.195, 0.175)),
        (5.0, (0.042, 0.125, 0.135)),
        (7.0, (0.030, 0.105, 0.125)),
        (11.0, (0.008, 0.045, 0.085)),
        (19.0, (0.003, 0.012, 0.045)),
    ]
    for k, c in enumerate(tint.data):
        d = max(0, -Z[k // n][k % n])
        c.color = (*[float(np.interp(d, [q[0] for q in deep], [q[1][i] for q in deep])) for i in range(3)], 1)
    WATER.node_tree.nodes["Principled BSDF"].inputs["Alpha"].default_value = 0.88
    WATER.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.22
    a = WATER.node_tree.nodes.new("ShaderNodeVertexColor")
    a.layer_name = "col"
    WATER.node_tree.links.new(a.outputs["Color"], WATER.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    pool.materials.append(WATER)

    # ---------- the bridge, whole
    if bridge:
        exec(chunk("# D, G, I: the stones", "# E: steel bars"))
        stones("D", "near face right", FACEW, -1, mirror=True)
        stones("G", "near wing right", S["wing"], -1, mirror=True)
        stones("I", "near guard wall right", S["parapet_far"], -1, deep=1.7)
        for p, kind in (("D", "face"), ("G", "wing")):
            for poly in geo["walls"][kind]:
                prism(p, "mortar near right", [(-x, z) for x, z in poly][::-1], -FACE + 0.22, -WALL, MORTAR)
        for poly in geo["walls"]["parapet_far"]:
            prism("I", "mortar", poly, -FACE + 0.22, -WALL + 0.1, MORTAR)
        exec(chunk("# F: concrete", "# H: gravel"))
        L = [p for p in IN if p[0] >= -0.001]
        U = [p for p in EX if p[0] >= -0.001]
        prism("F", "arch right near", L + U[::-1], -WALL, 0, CONCRETE)
        exec(chunk("# J: road", "# ---------- the walls bend outward"))
        far = np.linspace(0, SIDE, 40)
        z = lambda x: road(x) if abs(x) < 104 else max(road(104) - (abs(x) - 104) * 0.03, 17.3)
        for name, y0, y1, lift, m in (
            ("asphalt right", -13.3, 0, 0, ASPHALT),
            ("curb near right", -13.9, -13.3, 0.5, CURB),
            ("walk near right", -19.3, -13.9, 0.45, CONCRETE),
        ):
            prism("J", name, [(x, z(x) + lift) for x in far] + [(x, z(x) + lift - 1) for x in far[::-1]], y0, y1, m)
        for s in (-1, 1):  # the road goes on over the bank
            q = [(s * x, max(z(116) - (x - 116) * 0.035, 15.6)) for x in np.linspace(114, 214, 20)]
            prism("J", "road on", q + [(x, h - 1) for x, h in q[::-1]], -13.3, 13.3, ASPHALT)
        exec(chunk("# ---------- the walls bend outward", "# ---------- a horse path"))

    # ---------- trees
    # every tree has the same place in all states; those that would stand in the water or on the road are left out
    R = random.Random(21)
    for i in range(330):
        x, y, tall = R.uniform(-205, 205), R.uniform(-95, 325), R.uniform(26, 52)
        if abs(x) - bank(y) < 12 or abs(y) < 40 or (y < -30 and abs(x) < 104):
            continue
        tree(x, y, tall * (0.62 if y < 40 else 1), i)
    for i in range(240):  # boulders and bushes along the water
        y, s, off = R.uniform(-100, 280), R.choice((-1, 1)), R.uniform(-1.5, 5)
        r, green = R.choice([0.8, 1.1, 1.5, 2.0, 2.8]), R.random() < 0.42
        if bridge and -30 < y < 34:
            continue
        x = s * (bank(y) + off)
        bpy.ops.mesh.primitive_ico_sphere_add(
            subdivisions=2,
            radius=r * (1.5 if green else 1),
            location=(x + s * (5 if green else 0), y, max(height(x, y), -0.3) + r * 0.3),
        )
        o = bpy.context.object
        dent = random.Random(i)
        for v in o.data.vertices:
            v.co *= (
                dent.uniform(0.72, 1.18)
                if green
                else 1 + 0.2 * math.sin(v.co.x * 2.1 / r + i) * math.cos(v.co.y * 1.7 / r + 2 * i)
            )
        o.scale = (1.2, dent.uniform(0.85, 1.1), 0.75)
        o.data.shade_smooth()
        if not green:
            c = dent.choice([(0.40, 0.385, 0.36), (0.46, 0.44, 0.40), (0.37, 0.35, 0.32), (0.50, 0.475, 0.43)])
            at = o.data.color_attributes.new("col", "FLOAT_COLOR", "CORNER")
            for k in at.data:
                k.color = (*c, 1)
        o.data.materials.append(LEAF if green else STONE)

    # ---------- light and camera
    sun = bpy.data.lights.new("sun", "SUN")
    sun.energy, sun.angle, sun.color = 3.5, math.radians(3), (1, 0.95, 0.87)
    so = bpy.data.objects.new("sun", sun)
    so.rotation_euler = (math.radians(46), 0, math.radians(-38))
    scene.collection.objects.link(so)
    sky = bpy.data.worlds.new("w")
    scene.world = sky
    sky.use_nodes = True
    sky.node_tree.nodes["Background"].inputs[0].default_value = (0.60, 0.72, 0.84, 1)
    sky.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    cam = bpy.data.cameras.new("cam")
    co = bpy.data.objects.new("cam", cam)
    scene.collection.objects.link(co)
    scene.camera = co
    target, el, dist = Vector((0, 14, 0)), math.radians(46), 330
    co.location = target + Vector((0, -math.cos(el), math.sin(el))) * dist
    co.rotation_euler = (target - co.location).to_track_quat("-Z", "Y").to_euler()
    cam.sensor_width = 36
    cam.lens = 36 / (2 * math.tan(math.radians(23.6)))
    cam.clip_end = 3000
    r = scene.render
    r.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.transparent_max_bounces = 6
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.04
    r.resolution_x, r.resolution_y = W, round(W * 800 / 1500)
    r.image_settings.file_format = "PNG"
    r.use_persistent_data = False
    scene.view_settings.view_transform = "AgX"
    scene.view_settings.look = "AgX - Medium High Contrast"
    scene.view_settings.exposure = 0.25
    r.filepath = f"{OUT}/river_{state}.png"
    bpy.ops.render.render(write_still=True)
    print("done", state, flush=True)

    # ---------- the water alone: white on black
    def plain(name, value):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        t = m.node_tree
        t.nodes.clear()
        e, o = t.nodes.new("ShaderNodeEmission"), t.nodes.new("ShaderNodeOutputMaterial")
        e.inputs[0].default_value = (value, value, value, 1)
        t.links.new(e.outputs[0], o.inputs[0])
        return m

    white, black = plain("white", 1), plain("black", 0)
    for o in scene.objects:
        if o.type == "MESH":
            for k in range(len(o.data.materials)):
                o.data.materials[k] = white if o is river else black
    sky.node_tree.nodes["Background"].inputs[1].default_value = 0
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.look = "None"
    scene.view_settings.exposure = 0
    scene.cycles.samples = 8
    scene.cycles.use_denoising = False
    r.image_settings.color_mode = "BW"
    r.filepath = f"{OUT}/water_{state}.png"
    bpy.ops.render.render(write_still=True)

    # ---------- from a place on the water to a place in the picture
    P = [(-60, -80), (60, -80), (-60, 150), (60, 150), (0, 0), (-30, 40), (45, -40)]
    A = []
    for x, y in P:
        c = world_to_camera_view(scene, co, Vector((x, y, 0)))
        u, v = c.x, 1 - c.y
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y, -u], [0, 0, 0, x, y, 1, -v * x, -v * y, -v]]
    h = np.linalg.svd(np.array(A))[2][-1]
    (Path(OUT) / "river.json").write_text(json.dumps({"h": [round(float(q / h[8]), 7) for q in h], "open": OPEN, "share": SHARE}))
