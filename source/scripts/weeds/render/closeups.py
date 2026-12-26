"""Close-ups of the nine seeds, each alone in the light.

python closeups.py <folder for the pictures> [name of a seed] [samples] [width]
"""

import sys
from pathlib import Path

import bpy
import numpy as np

import stage
from shapes import SEEDS, unit

OUT = Path(sys.argv[1])
ONLY = sys.argv[2] if len(sys.argv) > 2 and sys.argv[2] != "all" else None
SAMPLES = int(sys.argv[3]) if len(sys.argv) > 3 else 96
WIDTH = int(sys.argv[4]) if len(sys.argv) > 4 else 560

# how each one lies: direction it points to, direction of its top, middle of the picture, and width of the picture in cm
POSE = {
    "cheatgrass": ((0.80, 0.0, 0.60), (-0.4, -0.7, 0.5), (0.0, 1.16, 0.0), 2.5),
    "bullthistle": ((0.42, 0.10, 0.90), (0, -1, 0.1), (0, 0.80, 0), 4.6),
    "salsify": ((0.30, -0.25, 0.92), (0.1, -1, 0), (0, -0.55, 0), 6.9),
    "starthistle": ((0.55, 0.0, 0.83), (0, -1, 0), (0, 0.03, 0), 1.25),
    "hedgeparsley": ((0.30, 0.0, 0.95), (0.5, -0.9, 0), (0, 0.0, 0), 0.95),
    "filaree": ((0.12, 0.0, 0.99), (0.2, -1, 0), (0.55, 1.15, 0.2), 4.3),
    "wallbarley": ((0.80, 0.0, 0.60), (0, -1, 0), (0.12, 2.0, 0), 5.3),
    "burclover": ((0.95, 0.1, 0.3), (0.10, -0.52, 0.85), (0, 0, 0), 1.34),
    "mullein": ((0.4, 0.0, 0.9), (0, -1, 0.2), (0, 0, 0), 0.36),
}

for name, make in SEEDS.items():
    if ONLY and name != ONLY:
        continue
    s = stage.reset(WIDTH, WIDTH * 3 // 4, SAMPLES)
    mats = stage.seed_materials()
    y, z, middle, wide = POSE[name]
    y = unit(y)
    z = unit(np.asarray(z) - y * (np.asarray(z) @ y))
    basis = np.array([np.cross(y, z), y, z])
    at = -np.asarray(middle) @ basis
    seeds = [(make(np.random.default_rng(3)), basis, at, 1.0)]
    if name == "mullein":  # a few of them, because they come by the thousand
        rng = np.random.default_rng(8)
        for x, h in ((-0.115, 0.03), (0.11, -0.035), (-0.04, -0.075), (0.05, 0.085)):
            d = unit(rng.normal(0, 1, 3) * [1, 0.4, 1])
            u = unit(np.cross(d, [0.2, 1, 0.1]))
            seeds.append(
                (
                    make(rng),
                    np.array([np.cross(d, u), d, u]),
                    np.array([x, rng.uniform(-0.03, 0.05), h]),
                    rng.uniform(0.9, 1.1),
                )
            )
    stage.put(seeds, mats)
    far = wide * 5.2
    stage.look((0, -far, far * 0.10), (0, 0, 0), 36 * 5.2 * 1.0, focus=far, stop=max(1.2, 60 * 0.10 / wide))
    # dark ground far behind, a warm sun from behind, and a cool sky from the front
    w = bpy.data.worlds.new("w")
    s.world = w
    if hasattr(w, "use_nodes"):
        w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    back = next(q for q in n if q.type == "BACKGROUND")
    at_, grad, ramp, ray = (
        n.new(k) for k in ("ShaderNodeTexCoord", "ShaderNodeSeparateXYZ", "ShaderNodeValToRGB", "ShaderNodeLightPath")
    )
    l.new(at_.outputs["Window"], grad.inputs[0])
    l.new(grad.outputs[1], ramp.inputs[0])
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = (0.010, 0.020, 0.024, 1), (
        0.030,
        0.060,
        0.066,
        1,
    )
    l.new(ramp.outputs[0], back.inputs[0])
    back.inputs[1].default_value = 1.0
    k = wide / 3.0
    stage.lamp("AREA", (4 * k, 5 * k, 5 * k), (0, 0, 0), 1500 * k * k, (1.0, 0.84, 0.62), 2.4 * k)
    stage.lamp("AREA", (-6 * k, -5 * k, 4 * k), (0, 0, 0), 760 * k * k, (1.0, 0.96, 0.90), 5 * k)
    stage.lamp("AREA", (-3 * k, 6 * k, -2 * k), (0, 0, 0), 520 * k * k, (1.0, 0.9, 0.75), 3 * k)
    s.render.filepath = str(OUT / f"{name}.png")
    bpy.ops.render.render(write_still=True)
