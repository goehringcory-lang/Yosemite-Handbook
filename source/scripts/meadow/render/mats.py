"""Materials of the meadow."""

import bpy
import numpy as np

import kit3d as k


def tinted(name, rough, glow, vary=0.0, spec=0.35, hue=0.0):
    """The color of each point, a little different from plant to plant. glow: how much light goes through."""
    q = k.Nodes(name)
    c = q.n("Attribute", attribute_name="Col").outputs["Color"]
    if vary:
        o = q.n("ObjectInfo").outputs["Random"]
        h = q.n("HueSaturation")
        q.put(c, h.inputs["Color"])
        q.put(q.math("ADD", 0.5 - hue, q.math("MULTIPLY", o, 2 * hue)), h.inputs["Hue"])
        q.put(
            q.math("ADD", 1 - vary, q.math("MULTIPLY", q.math("FRACT", q.math("MULTIPLY", o, 7.13)), 2 * vary)),
            h.inputs["Value"],
        )
        c = h.outputs[0]
    b = q.n("BsdfPrincipled")
    q.put(c, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    out = b.outputs[0]
    if glow:
        t = q.n("BsdfTranslucent")
        q.put(q.mix(0.35, c, (0.55, 0.62, 0.10)) if name == "leaf" else c, t.inputs[0])
        m = q.n("MixShader")
        m.inputs[0].default_value = glow
        q.put(b.outputs[0], m.inputs[1])
        q.put(t.outputs[0], m.inputs[2])
        out = m.outputs[0]
    e = q.n("OutputMaterial")
    q.t.links.new(out, e.inputs[0])
    return q.m


_set = None


def plants():
    global _set
    if _set is None:
        _set = [
            tinted("leaf", 0.42, 0.42, 0.20, 0.45, 0.018),
            tinted("petal", 0.5, 0.45, 0.06, 0.3),
            tinted("wood", 0.8, 0.0, 0.15, 0.2),
            tinted("scale", 0.55, 0.0, 0.15, 0.3),
        ]
    return _set


def build(name, b, mats=None):
    """A mesh from the pieces of plants.B, not yet in the scene."""
    v, f, c, m = b.arrays()
    me = bpy.data.meshes.new(name)
    me.from_pydata(v.tolist(), [], f)
    me.update()
    for q in mats or plants():
        me.materials.append(q)
    me.polygons.foreach_set("material_index", np.asarray(m, "i4"))
    me.polygons.foreach_set("use_smooth", np.ones(len(me.polygons), bool))
    a = me.color_attributes.new(name="Col", type="FLOAT_COLOR", domain="POINT")
    a.data.foreach_set("color", np.c_[c, np.ones(len(c))].astype("f4").ravel())
    return me


def place(me, at, turn=0.0, scale=1.0, lean=(0, 0)):
    o = bpy.data.objects.new(me.name, me)
    o.location = at
    o.rotation_euler = (lean[0], lean[1], turn)
    o.scale = (scale, scale, scale) if np.isscalar(scale) else scale
    bpy.context.scene.collection.objects.link(o)
    return o
