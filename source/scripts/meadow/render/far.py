"""What lies behind the meadow: lodgepole pines, and a granite ridge that is made up."""

import math

import bpy
import numpy as np

import kit3d as k
import land
import plants as p
from kit_np import fbm, smooth

HAZE = p.lin("#b7b4b4")


def hazy(q, c, full=2600.0):
    """The farther, the more of the color of the air."""
    d = q.n("CameraData").outputs["View Distance"]
    f = q.math("SUBTRACT", 1.0, q.math("EXPONENT", q.math("DIVIDE", d, -full)))
    return f


def with_haze(q, bsdf, full):
    f = hazy(q, None, full)
    e = q.n("Emission")
    e.inputs[0].default_value = (*HAZE, 1)
    e.inputs[1].default_value = 0.80
    m = q.n("MixShader")
    q.put(f, m.inputs[0])
    q.put(bsdf, m.inputs[1])
    q.put(e.outputs[0], m.inputs[2])
    o = q.n("OutputMaterial")
    q.t.links.new(m.outputs[0], o.inputs[0])
    q.m.cycles.emission_sampling = "NONE"
    return q.m


def pine_far(seed, h=16.0):
    """A lodgepole pine for the far edge: a narrow crown of many short boughs."""
    r = np.random.default_rng(seed)
    b = p.B()
    b.stem(np.array([[0, 0, 0], [0, 0, h * 0.5], [0, 0, h]]), [0.17, 0.12, 0.02], p.lin("#33291f"), 7, p.WOOD)
    low = r.uniform(0.02, 0.12)
    n = 330
    for i in range(n):
        t = low + (1 - low) * (i + r.random()) / n
        a = r.uniform(0, 6.283)
        wide = h * 0.115 * (1 - ((t - low) / (1 - low)) ** 1.5) * r.uniform(0.55, 1.15) + 0.22
        d = np.array([math.cos(a), math.sin(a), r.uniform(-0.28, 0.12)])
        at = np.array([0, 0, t * h])
        c = p.lin(["#33451f", "#3f5426", "#4d622d"][r.integers(3)]) * r.uniform(0.75, 1.25)
        for j in range(5):
            q = at + d * wide * r.uniform(0.35, 1.0) + r.normal(0, 0.10, 3)
            b.ball(
                q,
                (r.uniform(0.13, 0.26), r.uniform(0.18, 0.36)),
                c * r.uniform(0.8, 1.2),
                d + r.normal(0, 0.4, 3),
                p.LEAF,
                2,
                5,
            )
    return b


def forest_material():
    q = k.Nodes("forest")
    c = q.n("Attribute", attribute_name="Col").outputs["Color"]
    o = q.n("ObjectInfo").outputs["Random"]
    c = q.mix(q.math("MULTIPLY", o, 0.35), c, p.lin("#6a6a34"))
    b = q.n("BsdfPrincipled")
    q.put(c, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.8
    n = q.bump(q.noise(q.at("Object"), 9, 3), 1.0, 0.08)
    q.put(n, b.inputs["Normal"])
    return with_haze(q, b.outputs[0], 2300.0)


def forest(r):
    m = forest_material()
    import mats

    kinds = [mats.build(f"pine{j}", pine_far(j, 13 + 1.1 * j), [m] * 4) for j in range(6)]
    # the edge of the forest, open at the left where the meadow goes on
    n = 0
    for i in range(1500):
        x = r.uniform(-230, 230)
        y0 = (
            300
            + 60 * fbm(np.array([x * 0.011]), np.array([3.0]), 61, 3)[0] * 2
            - 150 * smooth(x, 20, 150)
            - 40 * smooth(-x, 60, 200)
        )
        y = float(y0) + r.exponential(28)
        s = r.uniform(0.55, 1.15) * (0.75 if y < y0 + 8 else 1)
        o = mats.place(kinds[r.integers(6)], (x, y, float(land.height(x, y)) - 0.1), r.uniform(0, 6.28), s)
        o.scale[0] = o.scale[1] = s * r.uniform(0.85, 1.25)
        n += 1
    # the dark inside of the forest
    q = k.Nodes("inside")
    b = q.n("BsdfDiffuse")
    b.inputs[0].default_value = (0.012, 0.018, 0.010, 1)
    k.mesh(
        "inside",
        [(-900, 470, -5), (900, 470, -5), (900, 470, 9), (-900, 470, 9)],
        [(0, 1, 2, 3)],
        with_haze(q, b.outputs[0], 2300.0),
        False,
    )
    # young pines that come into the meadow
    for i in range(46):
        x, y = r.uniform(-120, 150), r.uniform(90, 250)
        s = r.uniform(0.10, 0.35)
        mats.place(kinds[r.integers(6)], (x, y, float(land.height(x, y))), r.uniform(0, 6.28), s)
    return n


def ridge():
    """A granite crest with snow in its hollows. It is not a real one."""
    nx, ny = 900, 260
    x = np.linspace(-4200, 4200, nx)
    y = np.linspace(1400, 6200, ny)
    X, Y = np.meshgrid(x, y)
    u, v = X / 1000, Y / 1000
    rid = 1 - np.abs(fbm(u * 0.95 + 3.3, v * 0.9, 65, 6)) * 2.1
    base = 90 + 520 * smooth(Y, 1500, 4600) * (0.55 + 0.50 * smooth(fbm(u * 0.42 + 1.7, v * 0.3, 66, 3), -0.35, 0.42))
    H = base * (0.62 + 0.42 * rid) + 46 * fbm(u * 5, v * 5, 67, 5)
    H = H * (1 - 0.6 * smooth(Y, 5000, 6200)) - 40
    q = k.Nodes("ridge")
    w = q.at("Object")
    geo = q.n("NewGeometry")
    sep = q.n("SeparateXYZ")
    q.put(geo.outputs["Normal"], sep.inputs[0])
    up = sep.outputs[2]
    pos = q.n("SeparateXYZ")
    q.put(geo.outputs["Position"], pos.inputs[0])
    z = pos.outputs[2]
    n = q.noise(w, 0.012, 8, 0.62)
    rock = q.mix(q.ramp(n, 0.35, 0.65), p.lin("#9c958c"), p.lin("#d5cec3"))
    trees = q.mix(q.ramp(q.noise(w, 0.05, 4), 0.35, 0.65), p.lin("#3a4a2c"), p.lin("#566240"))
    low = q.ramp(q.math("ADD", z, q.math("MULTIPLY", n, 260)), 430, 300)
    low = q.math("MULTIPLY", low, q.ramp(up, 0.62, 0.82))
    c = q.mix(low, rock, trees)
    snow = q.math(
        "MULTIPLY",
        q.ramp(q.noise(w, 0.0042, 5, 0.6), 0.55, 0.60),
        q.math("MULTIPLY", q.ramp(up, 0.72, 0.86), q.ramp(z, 330, 440)),
    )
    c = q.mix(snow, c, (0.92, 0.94, 0.97))
    b = q.n("BsdfPrincipled")
    q.put(c, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.9
    q.put(q.bump(q.noise(w, 0.03, 8, 0.7), 1.0, 26), b.inputs["Normal"])
    land.grid_mesh("ridge", np.stack([X, Y, H], -1), nx, ny, with_haze(q, b.outputs[0], 11000.0))


def sky():
    """A clear evening: pale and warm low down, blue above, with a few thin clouds."""
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    t = w.node_tree
    b = t.nodes["Background"]
    q = k.Nodes.__new__(k.Nodes)
    q.t = t
    c = t.nodes.new("ShaderNodeTexCoord").outputs["Generated"]
    s = q.n("SeparateXYZ")
    q.put(c, s.inputs[0])
    z = s.outputs[2]
    # an evening: gold at the horizon, blue above
    col = q.mix(q.ramp(z, 0.030, 0.085), p.lin("#ffd9a0"), p.lin("#e2b9a2"))
    col = q.mix(q.ramp(z, 0.070, 0.118), col, p.lin("#8ea3bf"))
    col = q.mix(q.ramp(z, 0.105, 0.20), col, p.lin("#4d6f98"))
    col = q.mix(q.ramp(z, 0.20, 0.70), col, p.lin("#4a7ab8"))
    m = q.n("Mapping")
    q.put(c, m.inputs[0])
    m.inputs["Scale"].default_value = (1.6, 1.6, 26.0)
    cl = q.noise(m.outputs[0], 2.4, 7, 0.58, 0.4)
    col = q.mix(q.math("MULTIPLY", q.ramp(cl, 0.50, 0.70), q.ramp(z, 0.02, 0.10, 0.2, 0.8)), col, p.lin("#ffcf9c"))
    col = q.mix(q.ramp(z, 0.0, -0.05), col, (0.16, 0.15, 0.08))
    q.put(col, b.inputs[0])
    # brighter for the eye than as a lamp
    ray = t.nodes.new("ShaderNodeLightPath").outputs[0]
    q.put(q.math("ADD", 0.85, q.math("MULTIPLY", ray, 0.9)), b.inputs[1])
