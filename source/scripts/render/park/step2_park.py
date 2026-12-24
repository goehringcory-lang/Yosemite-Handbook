"""Step 2 of the front page map: the whole park as a model in Blender, in the light of five hours of June 21.

python step2_park.py OUT_FOLDER WIDTH SAMPLES STEP [light ...]     STEP 1 uses every 20 m square, 2 every 40 m
Writes one picture for each light, names.json (where the places stand in the picture), and where.png: for each point of
the picture its place on the map (red: west to east, green: south to north, blue: height in steps of 16 meters, 0 on the cut sides).
"""

import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector
from scipy import ndimage

OUT = Path(sys.argv[1])
WIDE, SAMPLES, STEP = (int(v) for v in sys.argv[2:5])
RAISED = 1.9  # heights are drawn this many times as tall
FLOOR = -1.5  # where the cut sides end, in kilometers of the model
KM = 0.02  # one square
HALF = (31, 40.5)
SHAPE = 0.56  # height of the picture as a share of its width



def sun_at(clock):
    """Direction and height of the sun over the park on June 21, in degrees. clock: hours, Pacific Daylight Time."""
    lat, tilt = math.radians(37.85), math.radians(23.44)
    turn = math.radians((clock - 13 - 2 / 60) * 15)  # the sun stands highest at 1:02 pm here
    high = math.asin(math.sin(lat) * math.sin(tilt) + math.cos(lat) * math.cos(tilt) * math.cos(turn))
    way = math.atan2(-math.sin(turn), math.cos(lat) * math.tan(tilt) - math.sin(lat) * math.cos(turn))
    return round(math.degrees(way) % 360, 1), round(math.degrees(high), 1)


# name: direction and height of the light, strength, softness, color, sky color and strength, exposure
LIGHT = {
    "dawn": (*sun_at(6.75), 6.2, 0.02, (1, 0.58, 0.34), (0.46, 0.50, 0.78), 0.62, 0.75),
    "morning": (*sun_at(9), 5.2, 0.012, (1, 0.90, 0.76), (0.50, 0.66, 1.0), 0.45, 0.0),
    "noon": (*sun_at(12), 4.6, 0.012, (1, 0.97, 0.92), (0.55, 0.70, 1.0), 0.4, -0.35),
    "afternoon": (*sun_at(16.5), 5.0, 0.012, (1, 0.93, 0.82), (0.50, 0.66, 1.0), 0.4, -0.1),
    "evening": (*sun_at(18.75), 6.0, 0.015, (1, 0.74, 0.46), (0.42, 0.54, 0.92), 0.45, 0.2),
    # the park under snow, for the card of the Snow page. Where the snow lies is illustrated
    "snow": (*sun_at(18.25), 3.4, 0.012, (1, 0.86, 0.70), (0.36, 0.52, 1.0), 0.42, -0.45),
    # a full moon, much brighter than it would be: at its true strength nothing could be seen
    "night": (252, 30, 1.5, 0.01, (0.42, 0.62, 1), (0.10, 0.18, 0.5), 0.3, 0.25),
}
PLACES = {
    "Yosemite Valley": (28.5, 51.2),
    "Half Dome": (34.23, 50.52),
    "El Capitan": (25.25, 50.52),
    "Tuolumne Meadows": (48.4, 36.1),
    "Hetch Hetchy": (15.0, 26.5),
    "Wawona": (22.8, 73.3),
    "Mariposa Grove": (27.4, 75.8),
    "Mount Lyell": (57.3, 51.7),
}

data = np.load("park.npz")
height, rgb, ndvi = data["height"].copy(), data["rgb"], data["ndvi"]
lake, rivers = data["lake"], data["rivers"] / 255
rng = np.random.default_rng(7)

# only the largest piece, with a border that is smooth enough to cut
park = ndimage.binary_opening(data["park"] > 127, iterations=5)
pieces, n = ndimage.label(park)
park = pieces == 1 + np.argmax(ndimage.sum(park, pieces, range(1, n + 1)))
park = ndimage.gaussian_filter(park.astype("f4"), 4) > 0.5

# trees stand above the ground: a rough surface where the satellite sees forest
forest = np.clip((ndvi - 0.42) / 0.25, 0, 1) * ~lake
crowns = ndimage.gaussian_filter(rng.random(height.shape, "f4"), 0.7)
crowns = np.clip((crowns - 0.5) / 0.25 + 0.5, 0, 1)
ground = height.copy()
height += forest * crowns * 34

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def picture(name, a):
    h, w = a.shape[:2]
    image = bpy.data.images.new(name, w, h, float_buffer=True, is_data=True)
    b = np.ones((h, w, 4), "f4")
    b[..., : a.shape[2]] = a
    image.pixels.foreach_set(b[::-1].ravel())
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
    o = bpy.data.objects.new(name, m)
    scene.collection.objects.link(o)
    return o


# ---------- the ground
d, p = height[::STEP, ::STEP], park[::STEP, ::STEP]
h, w = d.shape
j, i = np.mgrid[0:h, 0:w].astype("f4")
points = np.stack(
    [(i * STEP + 0.5) * KM - HALF[0], HALF[1] - (j * STEP + 0.5) * KM, d / 1000 * RAISED], -1
).reshape(-1, 3)
v = np.arange(h * w).reshape(h, w)
square = p[:-1, :-1] & p[1:, :-1] & p[:-1, 1:] & p[1:, 1:]
faces = np.stack([v[1:, :-1], v[1:, 1:], v[:-1, 1:], v[:-1, :-1]], -1)[square]
used = np.zeros(h * w, bool)
used[faces.ravel()] = True
top = mesh("top", points[used], (np.cumsum(used) - 1)[faces], True)
print("squares", len(faces))

# ---------- the cut sides: below every edge of the ground that has no neighbor
padded = np.pad(square, 1)
inside = padded[1:-1, 1:-1]
edges = []
for (dj, di), (a, b) in {
    (-1, 0): ((0, 0), (0, 1)),
    (1, 0): ((1, 1), (1, 0)),
    (0, -1): ((1, 0), (0, 0)),
    (0, 1): ((0, 1), (1, 1)),
}.items():
    e = inside & ~padded[1 + dj : padded.shape[0] - 1 + dj, 1 + di : padded.shape[1] - 1 + di]
    row, col = np.nonzero(e)
    edges.append(np.stack([v[row + a[0], col + a[1]], v[row + b[0], col + b[1]]], -1))
edges = np.concatenate(edges)
A, B = points[edges[:, 0]], points[edges[:, 1]]
low = lambda q: np.stack([q[:, 0], q[:, 1], np.full(len(q), FLOOR)], -1)
wall = np.stack([A, low(A), low(B), B], 1).reshape(-1, 3)
side = mesh("side", wall, np.arange(len(wall)).reshape(-1, 4), False)

# ---------- colors: the satellite picture, with clearer greens and lit water
color = np.clip(rgb * 2.5, 0, 1)
gray = color.mean(-1, keepdims=True)
color = np.clip(gray + (color - gray) * 1.25, 0.004, 0.86)
color *= 1 - 0.18 * forest[..., None] * (1 - crowns[..., None])
water = np.maximum(ndimage.gaussian_filter(lake.astype("f4"), 0.6), rivers)[..., None]
color = color * (1 - water) + np.array([0.03, 0.27, 0.52], "f4") * water
skin = picture("skin", color)
steep = np.hypot(*np.gradient(ndimage.gaussian_filter(ground, 1), KM * 1000))
snow = np.clip((ground - 1450) / 550, 0, 1) * np.clip((1.5 - steep) / 0.6, 0, 1) * (1 - 0.45 * forest * crowns)
white = picture("white", color + (np.array([0.80, 0.84, 0.90], "f4") - color) * (snow * (1 - rivers))[..., None])
wet = picture("wet", np.repeat(water, 3, -1))
# the border runs in small steps: the light on the cut sides follows its general direction instead
south, east = np.gradient(ndimage.gaussian_filter(park.astype("f4"), 22))
length = np.hypot(south, east) + 1e-6
outward = picture("outward", np.stack([-east / length, south / length, np.zeros_like(east)], -1) * 0.5 + 0.5)


def material(name, build):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    tree.nodes.clear()
    end = tree.nodes.new("ShaderNodeOutputMaterial")
    tree.links.new(build(tree.nodes.new, tree.links.new), end.inputs[0])
    return m


def over_map(new, link):
    """Where a point lies on the map, from 0 to 1, for the pictures laid over the ground."""
    at = new("ShaderNodeNewGeometry")
    m = new("ShaderNodeMapping")
    m.inputs["Location"].default_value = (0.5, 0.5, 0)
    m.inputs["Scale"].default_value = (1 / (2 * HALF[0]), 1 / (2 * HALF[1]), 1000 / RAISED / 4096)
    link(at.outputs["Position"], m.inputs[0])
    return m.outputs[0], at.outputs["Position"]


def ground_of(new, link):
    where, _ = over_map(new, link)
    s = new("ShaderNodeTexImage")
    s.name = "skin"
    s.image, s.extension, s.interpolation = skin, "EXTEND", "Cubic"
    k = new("ShaderNodeTexImage")
    k.image, k.extension = wet, "EXTEND"
    link(where, s.inputs[0])
    link(where, k.inputs[0])
    rough = new("ShaderNodeMapRange")
    rough.inputs[3].default_value, rough.inputs[4].default_value = 0.85, 0.16
    link(k.outputs[0], rough.inputs[0])
    b = new("ShaderNodeBsdfPrincipled")
    b.inputs["Specular IOR Level"].default_value = 0.3
    link(s.outputs[0], b.inputs["Base Color"])
    link(rough.outputs[0], b.inputs["Roughness"])
    return b.outputs[0]


def rock_of(new, link):
    where, at = over_map(new, link)
    way = new("ShaderNodeTexImage")
    way.image, way.extension = outward, "EXTEND"
    link(where, way.inputs[0])
    facing = new("ShaderNodeVectorMath")
    facing.operation = "MULTIPLY_ADD"
    facing.inputs[1].default_value, facing.inputs[2].default_value = (2, 2, 0), (-1, -1, 0)
    link(way.outputs[0], facing.inputs[0])
    stretch = new("ShaderNodeMapping")
    stretch.inputs["Scale"].default_value = (0.5, 0.5, 2.2)
    link(at, stretch.inputs[0])
    noise = new("ShaderNodeTexNoise")
    noise.inputs["Detail"].default_value, noise.inputs["Roughness"].default_value = 10, 0.62
    link(stretch.outputs[0], noise.inputs[0])
    tone = new("ShaderNodeValToRGB")
    tone.color_ramp.elements[0].position, tone.color_ramp.elements[1].position = 0.34, 0.68
    tone.color_ramp.elements[0].color = (0.10, 0.095, 0.09, 1)
    tone.color_ramp.elements[1].color = (0.42, 0.37, 0.31, 1)
    link(noise.outputs[0], tone.inputs[0])
    # darker toward the floor
    z = new("ShaderNodeSeparateXYZ")
    link(at, z.inputs[0])
    fade = new("ShaderNodeMapRange")
    fade.inputs[1].default_value, fade.inputs[2].default_value = FLOOR, 4.0
    fade.inputs[3].default_value, fade.inputs[4].default_value = 0.12, 1
    link(z.outputs[2], fade.inputs[0])
    mix = new("ShaderNodeMix")
    mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
    mix.inputs[0].default_value = 1
    link(tone.outputs[0], mix.inputs[6])
    link(fade.outputs[0], mix.inputs[7])
    bump = new("ShaderNodeBump")
    bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = 0.7, 0.3
    link(noise.outputs[0], bump.inputs["Height"])
    link(facing.outputs[0], bump.inputs["Normal"])
    b = new("ShaderNodeBsdfPrincipled")
    b.inputs["Roughness"].default_value = 0.8
    link(mix.outputs[2], b.inputs["Base Color"])
    link(bump.outputs[0], b.inputs["Normal"])
    return b.outputs[0]


top.data.materials.append(material("ground", ground_of))
side.data.materials.append(material("rock", rock_of))

# ---------- camera: from the southwest, so that the long side of the park fills a wide picture
camera = bpy.data.cameras.new("camera")
eye = bpy.data.objects.new("camera", camera)
scene.collection.objects.link(eye)
scene.camera = eye
camera.lens, camera.clip_end = 85, 2000
render = scene.render
render.resolution_x, render.resolution_y = WIDE, round(WIDE * SHAPE)
turn, up = math.radians(236), math.radians(37)
back = Vector((math.sin(turn) * math.cos(up), math.cos(turn) * math.cos(up), math.sin(up)))
eye.rotation_euler = back.to_track_quat("Z", "Y").to_euler()
rim = [Vector(q) for q in np.concatenate([points[used][::997], wall[::41]]).tolist()]
aim, far = Vector((0, 0, 1)), 230.0
for _ in range(30):  # move until the model fills the picture, with a small margin
    eye.location = aim + back * far
    bpy.context.view_layer.update()
    seen = np.array([world_to_camera_view(scene, eye, q)[:2] for q in rim])
    lo, hi = seen.min(0), seen.max(0)
    width = 2 * far * math.tan(camera.angle_x / 2)
    right, above = eye.matrix_world.col[0].xyz, eye.matrix_world.col[1].xyz
    aim += right * ((lo[0] + hi[0]) / 2 - 0.5) * width + above * ((lo[1] + hi[1]) / 2 - 0.5) * width * SHAPE
    far *= max(hi - lo) / 0.975
print("fills", lo.round(3), hi.round(3), "distance", round(far, 1))

names = {}
for name, (x, z) in PLACES.items():
    q = Vector((x - HALF[0], HALF[1] - z, float(ground[int(z / KM), int(x / KM)]) / 1000 * RAISED))
    s = world_to_camera_view(scene, eye, q)
    names[name] = [round(s.x * 100, 2), round((1 - s.y) * 100, 2)]
(OUT / "names.json").write_text(json.dumps(names))

# ---------- light and pictures
world = bpy.data.worlds.new("sky")
scene.world = world
world.use_nodes = True
sky = world.node_tree.nodes["Background"]
lamp = bpy.data.lights.new("sun", "SUN")
sun = bpy.data.objects.new("sun", lamp)
scene.collection.objects.link(sun)
render.engine = "CYCLES"
render.film_transparent = True
render.image_settings.file_format, render.image_settings.color_mode = "PNG", "RGBA"
render.use_persistent_data = True
cycles = scene.cycles
cycles.device, cycles.samples, cycles.max_bounces = "CPU", SAMPLES, 4
cycles.use_denoising, cycles.use_adaptive_sampling, cycles.adaptive_threshold = True, True, 0.02
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
print({k: q[:2] for k, q in LIGHT.items()})
for name in sys.argv[5:] or LIGHT:
    if name == "where":
        continue
    way, high, strength, soft, tint, blue, glow, exposure = LIGHT[name]
    way, high = math.radians(way), math.radians(high)
    toward = Vector((math.sin(way) * math.cos(high), math.cos(way) * math.cos(high), math.sin(high)))
    sun.rotation_euler = toward.to_track_quat("Z", "Y").to_euler()
    top.data.materials[0].node_tree.nodes["skin"].image = white if name == "snow" else skin
    lamp.energy, lamp.angle, lamp.color = strength, soft, tint
    sky.inputs[0].default_value, sky.inputs[1].default_value = (*blue, 1), glow
    scene.view_settings.exposure = exposure
    render.filepath = str(OUT / f"{name}.png")
    bpy.ops.render.render(write_still=True)

# ---------- the same view once more, with the place on the map in place of a color
if not sys.argv[5:] or "where" in sys.argv[5:]:

    def place_of(new, link):
        where, _ = over_map(new, link)
        e = new("ShaderNodeEmission")
        link(where, e.inputs[0])
        return e.outputs[0]

    def nowhere(new, link):
        e = new("ShaderNodeEmission")
        e.inputs[0].default_value = (0, 0, 0, 1)
        return e.outputs[0]

    for o, build in ((top, place_of), (side, nowhere)):
        o.data.materials[0] = material("where", build)
        o.data.materials[0].cycles.emission_sampling = "NONE"
    render.resolution_x, render.resolution_y = 640, round(640 * SHAPE)
    cycles.samples, cycles.use_denoising, cycles.use_adaptive_sampling = 1, False, False
    cycles.pixel_filter_type, cycles.filter_width = "BOX", 0.01
    scene.view_settings.view_transform, scene.view_settings.look = "Raw", "None"
    scene.view_settings.exposure, render.dither_intensity = 0, 0
    render.filepath = str(OUT / "where.png")
    bpy.ops.render.render(write_still=True)
