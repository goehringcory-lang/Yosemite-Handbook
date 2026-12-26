"""Takes a picture of the meadow that scene.py saved.

    python shoot.py MEADOW.blend OUT.png PERCENT SAMPLES [wet] [box=left,top,right,bottom] [at=x,z,width] [bugs=x,z] [hole=mm]

PERCENT       of 2,600 x 1,040 pixels, or of 2,048 x 819 for a close view
wet           the water stands high, as in late June. Without it, it stands low, as in September
box           renders only this part of the picture, in parts of its width and height
at            a close view of a place in the cut: its middle and its width, in meters. The camera stays where it is, so close
              views fit exactly over the whole picture
bugs          puts leaves with small animals in front of the cut and shows them close up. Also writes OUT.json, with the
              place of each animal
hole          how wide the lens is open, in millimeters. A wide lens blurs what lies in front of the cut and behind it
All pictures of one run come from the same MEADOW.blend, or their plants would not match."""

import json
import sys
import time

import bpy
from mathutils import Vector

import bugs
import kit3d as k

T0 = time.time()
BLEND, OUT, PERCENT, SAMPLES = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
opt = dict(q.split("=") if "=" in q else (q, True) for q in sys.argv[5:])
AWAY, EYE = 6.5, 0.86  # the camera of scene.py: how far in front of the cut, and how high
bpy.ops.wm.open_mainfile(filepath=BLEND)
sc = bpy.context.scene

wet = "wet" in opt
for m in bpy.data.materials:
    if m.use_nodes and "WET" in m.node_tree.nodes:
        m.node_tree.nodes["WET"].outputs[0].default_value = 1.0 if wet else 0.0
for o in bpy.data.objects:
    if o.name.startswith("water in the well"):
        o.hide_render = not wet


def is_plant_near(o, x):
    """A plant at the front edge of the meadow, where the small animals need room."""
    small_mesh = o.type == "MESH" and len(o.data.vertices) < 60000 and o.location.length > 0
    return small_mesh and abs(o.location.x - x) < 0.10 and -0.01 < o.location.y < 0.10


small = []
if "bugs" in opt:
    bx, bz = (float(q) for q in opt["bugs"].split(","))
    for o in [o for o in bpy.data.objects if is_plant_near(o, bx)]:
        bpy.data.objects.remove(o)
    old = set(bpy.data.objects)
    named = bugs.scene(bx, bz)
    small = [o for o in bpy.data.objects if o not in old]
    nearer = AWAY / (AWAY - 0.05)  # they stand 5 cm in front of the cut
    named["window"] = [bx * nearer, EYE + (bz - EYE) * nearer, bugs.WINDOW[0] / 1000 * nearer]
    opt["at"] = ",".join(str(q) for q in named["window"])
    with open(OUT.replace(".png", ".json"), "w") as f:
        json.dump(named, f)

# The light: one low sun from behind for all that grows, one from in front for the cut, and a large soft lamp. In life there
# is one sun, and the cut would lie in the shade.
BELOW = (
    "face",
    "stone",
    "roots",
    "charcoal",
    "log",
    "nest",
    "pipe",
    "cap",
    "plug",
    "water in the well",
    "gopher",
    "fur",
)
under, over, near = (bpy.data.collections.new(n) for n in ("under", "over", "near"))
for o in bpy.data.objects:
    if o in small:
        near.objects.link(o)
    elif o.type == "MESH":
        low = o.name.startswith(BELOW) and not (o.name.startswith("fur") and o.data.vertices[0].co.z > -0.05)
        (under if low else over).objects.link(o)
for toward, energy, angle, color, what in (
    ((-0.86, 0.26, 0.33), 11.5, 0.8, (1, 0.74, 0.46), over),
    ((-0.74, -0.56, 0.36), 7.0, 1.5, (1, 0.88, 0.72), under),
    ((-0.66, -0.20, 0.55), 9.0, 0.6, (1, 0.84, 0.62), near),
):
    if len(what.objects):
        k.sun(toward, energy, angle, color).light_linking.receiver_collection = what
lamp = bpy.data.lights.new("panel", "AREA")
lamp.shape, lamp.size, lamp.size_y = "RECTANGLE", 4.0, 3.0
lamp.energy, lamp.color = 330, (1, 0.92, 0.80)
panel = bpy.data.objects.new("panel", lamp)
panel.location = (-3.0, -7.0, 2.2)
panel.rotation_euler = (panel.location - Vector((0.8, 0, 0.3))).to_track_quat("Z", "Y").to_euler()
sc.collection.objects.link(panel)
sky = next(n for n in sc.world.node_tree.nodes if n.type == "MATH" and n.operation == "ADD")
sky.inputs[0].default_value = 0.80

v = sc.view_settings
v.view_transform, v.look, v.exposure = "AgX", "AgX - Punchy", 0.55
sc.render.resolution_percentage = PERCENT
if "at" in opt:
    x, z, wide = (float(q) for q in opt["at"].split(","))
    sc.render.resolution_x, sc.render.resolution_y = 2048, 819
    c = sc.camera.data
    hole = float(opt.get("hole", c.lens / c.dof.aperture_fstop))
    c.lens = 36 * AWAY / wide
    c.shift_x, c.shift_y = x / wide, (z - EYE) / wide
    c.dof.aperture_fstop = c.lens / hole
    c.dof.focus_distance = AWAY + (-0.05 if small else 0.15)
k.shoot(OUT, [float(q) for q in opt["box"].split(",")] if "box" in opt else None, SAMPLES)
print("done", round(time.time() - T0, 1), "s")
