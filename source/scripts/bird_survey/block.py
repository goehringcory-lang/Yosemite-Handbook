"""Step 3: the Sierra Nevada around Yosemite as a model, from the oak foothills to Mono Lake, on a June morning. Blender (bpy 5.3).

python block.py ROADS.json GROUND_FOLDER OUT_FOLDER [WIDTH SAMPLES]

GROUND_FOLDER  ground.npz and park.json from ground.py
Writes block.png    the picture, with a clear background. About 90 seconds on four processor cores
       places.json  where each point of the roads and of the park border stands in the picture: x, y (shares of its width
                    and height), and 1 where the camera sees it, 0 where a ridge hides it
Heights are drawn 2.15 times as tall as they are.
"""

import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

roads_file, ground_folder, out = map(Path, sys.argv[1:4])
WIDTH, SAMPLES = (int(v) for v in (sys.argv[4:6] or (1840, 72)))
RAISED, FLOOR = 2.15, -3.0  # how much taller than life, and the depth of the block in kilometers
CAMERA = math.radians(186), math.radians(34)  # direction (from the back of the block) and height above the horizon
CLOCK, LATITUDE, SUN_NORTH = 8.5, math.radians(37.85), math.radians(23.3)  # 8:30 on a morning in mid June
SPOTS = {
    "Yosemite Valley": (271000, 4180300), "Mono Lake": (326000, 4209000), "Tuolumne Meadows": (290900, 4194900),
    "Sonora Pass": (268300, 4245300), "Mammoth Lakes": (325500, 4168800), "Oakhurst": (263900, 4134700),
    "Groveland": (222600, 4192800),
}  # fmt: skip

ground = np.load(ground_folder / "ground.npz")
Z, COLOR, ALONG, ACROSS, METERS = ground["z"], ground["c"], ground["U"], ground["V"], float(ground["cell"])
u0, u1, v0, v1 = ground["u"]
CELL = METERS / 1000  # the model is measured in kilometers
ROWS, COLUMNS = Z.shape
HALF = COLUMNS * CELL / 2, ROWS * CELL / 2


def blur(a, size):
    k = np.exp(-0.5 * (np.arange(-int(3 * size) - 1, int(3 * size) + 2) / size) ** 2)
    k /= k.sum()
    line = lambda v: np.convolve(np.pad(v, len(k) // 2, "edge"), k, "valid")
    return np.apply_along_axis(line, 1, np.apply_along_axis(line, 0, a))


def colors():
    """The satellite's colors, a little stronger. Water is found by its dark color on flat ground and painted blue."""
    f = COLOR.astype("f4") / 255
    slope = np.hypot(*np.gradient(Z, METERS))
    lake = blur(((f.max(-1) < 0.33) & (slope < 0.012) & (f[..., 0] < 0.14)).astype("f4"), 1.2) > 0.55
    f = f**2.2
    gray = f.mean(-1, keepdims=True)
    f = np.clip(gray + (f - gray) * 1.10, 0, 1) ** 0.86 * 0.95
    wet = np.clip(blur(lake.astype("f4"), 0.8), 0, 1)[..., None]
    return f * (1 - wet) + np.array([0.012, 0.09, 0.15], "f4") * wet, np.repeat(wet, 3, -1)


def picture(name, a):
    h, w = a.shape[:2]
    image = bpy.data.images.new(name, w, h, float_buffer=True, is_data=True)
    pixels = np.ones((h, w, 4), "f4")
    pixels[..., :3] = a
    image.pixels.foreach_set(pixels[::-1].ravel())
    image.update()
    return image


def mesh(name, points, faces, smooth):
    m = bpy.data.meshes.new(name)
    m.vertices.add(len(points))
    m.vertices.foreach_set("co", points.astype("f4").ravel())
    m.loops.add(faces.size)
    m.loops.foreach_set("vertex_index", faces.astype("i4").ravel())
    m.polygons.add(len(faces))
    m.polygons.foreach_set("loop_start", np.arange(0, faces.size, 4, dtype="i4"))
    m.polygons.foreach_set("use_smooth", np.full(len(faces), smooth))
    m.update(calc_edges=True)
    thing = bpy.data.objects.new(name, m)
    scene.collection.objects.link(thing)
    return thing


def material(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    tree.nodes.clear()
    end = tree.nodes.new("ShaderNodeOutputMaterial")
    tree.links.new(build(tree.nodes.new, tree.links.new), end.inputs[0])
    return m


def surface(skin, wet):
    def build(new, link):
        place, spread = new("ShaderNodeNewGeometry"), new("ShaderNodeMapping")
        spread.inputs["Location"].default_value = 0.5, 0.5, 0
        spread.inputs["Scale"].default_value = 1 / (2 * HALF[0]), 1 / (2 * HALF[1]), 0
        link(place.outputs["Position"], spread.inputs[0])
        look, water = new("ShaderNodeTexImage"), new("ShaderNodeTexImage")
        look.image, look.extension, look.interpolation = skin, "EXTEND", "Cubic"
        water.image, water.extension = wet, "EXTEND"
        shine = new("ShaderNodeMapRange")
        shine.inputs[3].default_value, shine.inputs[4].default_value = 0.9, 0.14
        end = new("ShaderNodeBsdfPrincipled")
        end.inputs["Specular IOR Level"].default_value = 0.3
        link(spread.outputs[0], look.inputs[0])
        link(spread.outputs[0], water.inputs[0])
        link(water.outputs[0], shine.inputs[0])
        link(look.outputs[0], end.inputs["Base Color"])
        link(shine.outputs[0], end.inputs["Roughness"])
        return end.outputs[0]

    return build


def rock(new, link):
    """The cut sides of the block: gray layers, darker toward the bottom."""
    place, stretch, noise = new("ShaderNodeNewGeometry"), new("ShaderNodeMapping"), new("ShaderNodeTexNoise")
    stretch.inputs["Scale"].default_value = 0.22, 0.22, 1.1
    noise.inputs["Detail"].default_value, noise.inputs["Roughness"].default_value = 10, 0.62
    tone = new("ShaderNodeValToRGB")
    dark, light = tone.color_ramp.elements
    dark.position, light.position = 0.34, 0.68
    dark.color, light.color = (0.10, 0.095, 0.09, 1), (0.42, 0.37, 0.31, 1)
    height, fade, both = new("ShaderNodeSeparateXYZ"), new("ShaderNodeMapRange"), new("ShaderNodeMix")
    fade.inputs[1].default_value, fade.inputs[2].default_value = FLOOR, 4
    fade.inputs[3].default_value, fade.inputs[4].default_value = 0.10, 1
    both.data_type, both.blend_type = "RGBA", "MULTIPLY"
    both.inputs[0].default_value = 1
    end = new("ShaderNodeBsdfPrincipled")
    end.inputs["Roughness"].default_value = 0.85
    link(place.outputs["Position"], stretch.inputs[0])
    link(stretch.outputs[0], noise.inputs[0])
    link(noise.outputs[0], tone.inputs[0])
    link(place.outputs["Position"], height.inputs[0])
    link(height.outputs[2], fade.inputs[0])
    link(tone.outputs[0], both.inputs[6])
    link(fade.outputs[0], both.inputs[7])
    link(both.outputs[2], end.inputs["Base Color"])
    return end.outputs[0]


def lamp(name, towards, strength, size, color):
    light = bpy.data.lights.new(name, "SUN")
    light.energy, light.angle, light.color = strength, size, color
    thing = bpy.data.objects.new(name, light)
    thing.rotation_euler = towards.to_track_quat("Z", "Y").to_euler()
    scene.collection.objects.link(thing)


def sun():
    """Where the sun stands at that hour, turned into the direction of the block."""
    hour = math.radians((CLOCK - 13 - 2 / 60) * 15)
    high = math.asin(
        math.sin(LATITUDE) * math.sin(SUN_NORTH) + math.cos(LATITUDE) * math.cos(SUN_NORTH) * math.cos(hour)
    )
    way = math.atan2(-math.sin(hour), math.cos(LATITUDE) * math.tan(SUN_NORTH) - math.sin(LATITUDE) * math.cos(hour))
    way -= math.radians(140 - 90)
    return Vector((math.sin(way) * math.cos(high), math.cos(way) * math.cos(high), math.sin(high)))


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rows, columns = np.mgrid[0:ROWS, 0:COLUMNS].astype("f4")
top = np.stack([(columns + 0.5) * CELL - HALF[0], HALF[1] - (rows + 0.5) * CELL, Z / 1000 * RAISED], -1).reshape(-1, 3)
n = np.arange(ROWS * COLUMNS).reshape(ROWS, COLUMNS)
squares = np.stack([n[1:, :-1], n[1:, 1:], n[:-1, 1:], n[:-1, :-1]], -1).reshape(-1, 4)
skin, wet = colors()
mesh("top", top, squares, True).data.materials.append(
    material("ground", surface(picture("skin", skin), picture("wet", wet)))
)
edge = [(n[-1, :-1], n[-1, 1:]), (n[1:, 0], n[:-1, 0]), (n[1:, -1], n[:-1, -1]), (n[0, 1:], n[0, :-1])]
a, b = (top[np.concatenate([e[i] for e in edge])] for i in (0, 1))
low = lambda q: np.column_stack([q[:, :2], np.full(len(q), FLOOR)])
sides = np.stack([a, low(a), low(b), b], 1).reshape(-1, 3)
mesh("sides", sides, np.arange(len(sides)).reshape(-1, 4), False).data.materials.append(material("rock", rock))

# the camera moves until the block fills the picture
lens = bpy.data.cameras.new("camera")
lens.lens, lens.clip_end = 85, 4000
eye = bpy.data.objects.new("camera", lens)
scene.collection.objects.link(eye)
scene.camera = eye
turn, up = CAMERA
back = Vector((math.sin(turn) * math.cos(up), math.cos(turn) * math.cos(up), math.sin(up)))
eye.rotation_euler = back.to_track_quat("Z", "Y").to_euler()
rim = [Vector(q) for q in np.concatenate([top[::997], sides[::41]]).tolist()]
aim, far, shape = Vector((0, 0, 1)), 420.0, 0.7
render = scene.render
render.resolution_x = WIDTH
for step in range(40):
    render.resolution_y = round(WIDTH * shape)
    eye.location = aim + back * far
    bpy.context.view_layer.update()
    seen = np.array([world_to_camera_view(scene, eye, q)[:2] for q in rim])
    lo, hi = seen.min(0), seen.max(0)
    wide = 2 * far * math.tan(lens.angle_x / 2)
    right, above = eye.matrix_world.col[0].xyz, eye.matrix_world.col[1].xyz
    aim += right * ((lo[0] + hi[0]) / 2 - 0.5) * wide + above * ((lo[1] + hi[1]) / 2 - 0.5) * wide * shape
    far *= (hi[0] - lo[0]) / 0.985
    if step < 30:
        shape *= (hi[1] - lo[1]) / 0.985

graph = bpy.context.evaluated_depsgraph_get()


def place(x, y, lift=60):
    """A point of the map in the picture, and whether the camera sees it."""
    u, v = x * ALONG[0] + y * ALONG[1], x * ACROSS[0] + y * ACROSS[1]
    c = min(max((u - u0) / METERS - 0.5, 0), COLUMNS - 1.001)
    r = min(max((v1 - v) / METERS - 0.5, 0), ROWS - 1.001)
    j, i = int(r), int(c)
    p, q = r - j, c - i
    z = Z[j, i] * (1 - p) * (1 - q) + Z[j + 1, i] * p * (1 - q) + Z[j, i + 1] * (1 - p) * q + Z[j + 1, i + 1] * p * q
    spot = Vector(((u - u0) / 1000 - HALF[0], HALF[1] - (v1 - v) / 1000, float(z + lift) / 1000 * RAISED))
    at, way = world_to_camera_view(scene, eye, spot), spot - eye.location
    hit, where, *_ = scene.ray_cast(graph, eye.location, way.normalized())
    hidden = hit and (where - eye.location).length < way.length - 0.9
    return [round(at.x, 5), round(1 - at.y, 5), 0 if hidden else 1]


places = {
    "size": [render.resolution_x, render.resolution_y],
    "roads": {
        k: {"line": [place(*p) for p in r["line"]], "stops": [place(*p) for p in r["stops"]]}
        for k, r in json.loads(roads_file.read_text()).items()
    },
    "park": [[place(*p) for p in line] for line in json.loads((ground_folder / "park.json").read_text())],
    "spots": {name: place(*p) for name, p in SPOTS.items()},
}
(out / "places.json").write_text(json.dumps(places))

lamp("sun", sun(), 5.0, 0.012, (1, 0.89, 0.74))
soft = back.copy()
soft.z = 0.55
lamp("fill", soft.normalized(), 0.75, 0.5, (0.80, 0.88, 1))
scene.world = bpy.data.worlds.new("sky")
scene.world.use_nodes = True
sky = scene.world.node_tree.nodes["Background"]
sky.inputs[0].default_value, sky.inputs[1].default_value = (0.50, 0.66, 1, 1), 0.5
render.engine, render.film_transparent = "CYCLES", True
render.image_settings.file_format, render.image_settings.color_mode = "PNG", "RGBA"
cycles = scene.cycles
cycles.device, cycles.samples, cycles.max_bounces = "CPU", SAMPLES, 3
cycles.use_denoising, cycles.use_adaptive_sampling, cycles.adaptive_threshold = True, True, 0.02
look = scene.view_settings
look.view_transform, look.look, look.exposure = "AgX", "AgX - Medium High Contrast", -0.2
render.filepath = str(out / "block.png")
bpy.ops.render.render(write_still=True)
