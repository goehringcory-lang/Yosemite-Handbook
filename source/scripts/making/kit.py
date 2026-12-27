"""Small helpers for Blender: meshes from arrays, materials written as formulas, light, camera, and pictures."""

import math
import bpy
import numpy as np
from mathutils import Vector


# ---------- materials: a socket that can be added, multiplied, and mixed
class S:
    def __init__(s, m, o):
        s.m, s.o = m, o

    def _b(s, op, b, swap=False):
        n = s.m.t.nodes.new("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((b, s) if swap else (s, b)):
            s.m.put(n.inputs[i], v)
        return S(s.m, n.outputs[0])

    def __add__(s, b):
        return s._b("ADD", b)

    __radd__ = __add__

    def __mul__(s, b):
        return s._b("MULTIPLY", b)

    __rmul__ = __mul__

    def __sub__(s, b):
        return s._b("SUBTRACT", b)

    def __rsub__(s, b):
        return s._b("SUBTRACT", b, True)

    def __truediv__(s, b):
        return s._b("DIVIDE", b)

    def __rtruediv__(s, b):
        return s._b("DIVIDE", b, True)

    def __pow__(s, b):
        return s._b("POWER", b)

    def __neg__(s):
        return s._b("MULTIPLY", -1.0)

    def max(s, b):
        return s._b("MAXIMUM", b)

    def min(s, b):
        return s._b("MINIMUM", b)

    def f(s, op):
        return s._b(op, 0.0)

    def sin(s):
        return s.f("SINE")

    def abs(s):
        return s.f("ABSOLUTE")

    def fract(s):
        return s.f("FRACT")

    def floor(s):
        return s.f("FLOOR")

    def exp(s):
        return s.f("EXPONENT")

    def clamp(s, a=0.0, b=1.0):
        return s.max(a).min(b)

    def step(s, a, b):  # smooth step from a to b; b may be the smaller one
        n = s.m.t.nodes.new("ShaderNodeMapRange")
        n.interpolation_type = "SMOOTHSTEP"
        n.clamp = True
        flip = isinstance(a, (int, float)) and isinstance(b, (int, float)) and a > b
        for i, v in ((0, s), (1, b if flip else a), (2, a if flip else b), (3, 1.0 if flip else 0.0), (4, 0.0 if flip else 1.0)):
            s.m.put(n.inputs[i], v)
        return S(s.m, n.outputs[0])


class Mat:
    def __init__(m, name):
        m.mat = bpy.data.materials.new(name)
        try:
            m.mat.use_nodes = True
        except Exception:
            pass
        m.t = m.mat.node_tree
        m.t.nodes.clear()
        m.vals = {}
        m.mat.cycles.emission_sampling = "NONE"

    def n(m, kind, **a):
        o = m.t.nodes.new("ShaderNode" + kind)
        for k, v in a.items():
            setattr(o, k, v)
        return o

    def put(m, i, v):
        if isinstance(v, S):
            m.t.links.new(v.o, i)
        elif isinstance(v, (tuple, list)):
            i.default_value = (*v, 1.0)[: len(i.default_value)]
        elif isinstance(v, (int, float, np.floating)):
            try:
                i.default_value = float(v)
            except TypeError:
                i.default_value = (float(v),) * len(i.default_value)
        else:
            m.t.links.new(v, i)

    def val(m, name, v=0.0):  # a number that the film changes from picture to picture
        n = m.n("Value")
        n.outputs[0].default_value = v
        m.vals[name] = n.outputs[0]
        return S(m, n.outputs[0])

    def set(m, **k):
        for a, v in k.items():
            if a in m.vals:
                m.vals[a].default_value = float(v)

    def attr(m, name, kind="Fac"):
        n = m.n("Attribute", attribute_name=name)
        return S(m, n.outputs[kind])

    def pos(m):
        return S(m, m.n("NewGeometry").outputs["Position"])

    def normal(m):
        return S(m, m.n("NewGeometry").outputs["Normal"])

    def facing(m, blend=0.5):
        n = m.n("LayerWeight")
        n.inputs[0].default_value = blend
        return S(m, n.outputs["Facing"])

    def xyz(m, v):
        n = m.n("SeparateXYZ")
        m.put(n.inputs[0], v)
        return [S(m, o) for o in n.outputs]

    def vec(m, x=0.0, y=0.0, z=0.0):
        n = m.n("CombineXYZ")
        [m.put(i, v) for i, v in zip(n.inputs, (x, y, z))]
        return S(m, n.outputs[0])

    def noise(m, p, scale=1.0, detail=4.0, rough=0.55, warp=0.0, color=False, w=None, kind=None):
        n = m.n("TexNoise", noise_dimensions="4D" if w is not None else "3D")
        if kind:
            n.noise_type = kind
        m.put(n.inputs["Vector"], p)
        m.put(n.inputs["Scale"], scale)
        m.put(n.inputs["Detail"], detail)
        m.put(n.inputs["Roughness"], rough)
        m.put(n.inputs["Distortion"], warp)
        if w is not None:
            m.put(n.inputs["W"], w)
        return S(m, n.outputs[1 if color else 0])

    def cells(m, p, scale=1.0, kind="F1", out="Distance", jitter=1.0):
        n = m.n("TexVoronoi", feature=kind)
        m.put(n.inputs["Vector"], p)
        m.put(n.inputs["Scale"], scale)
        m.put(n.inputs["Randomness"], jitter)
        return S(m, n.outputs[out])

    def hash(m, v):
        n = m.n("TexWhiteNoise", noise_dimensions="1D")
        m.put(n.inputs["W"], v)
        return S(m, n.outputs[0])

    def mix(m, f, a, b, mode="MIX"):
        n = m.n("Mix", data_type="RGBA", blend_type=mode, clamp_factor=True)
        m.put(n.inputs[0], f)
        m.put(n.inputs[6], a)
        m.put(n.inputs[7], b)
        return S(m, n.outputs[2])

    def ramp(m, f, stops, ease="LINEAR"):
        n = m.n("ValToRGB")
        r = n.color_ramp
        r.interpolation = ease
        while len(r.elements) < len(stops):
            r.elements.new(0.5)
        for e, (p, c) in zip(r.elements, stops):
            e.position = p
            e.color = (*c, 1.0)
        m.put(n.inputs[0], f)
        return S(m, n.outputs[0])

    def add(m, a, b):  # vectors
        n = m.n("VectorMath", operation="ADD")
        m.put(n.inputs[0], a)
        m.put(n.inputs[1], b)
        return S(m, n.outputs[0])

    def scale(m, a, k):
        n = m.n("VectorMath", operation="MULTIPLY")
        m.put(n.inputs[0], a)
        m.put(n.inputs[1], k if isinstance(k, (tuple, list)) else (k, k, k))
        return S(m, n.outputs[0])

    def bump(m, h, dist=0.05, strength=1.0):
        n = m.n("Bump")
        m.put(n.inputs["Height"], h)
        m.put(n.inputs["Distance"], dist)
        m.put(n.inputs["Strength"], strength)
        return S(m, n.outputs[0])

    def out(
        m,
        color=(0.5, 0.5, 0.5),
        rough=0.8,
        spec=0.25,
        bump=None,
        glow=None,
        power=1.0,
        alpha=None,
        coat=0.0,
        metal=0.0,
        sheen=0.0,
        sss=0.0,
    ):
        b = m.n("BsdfPrincipled")
        m.put(b.inputs["Base Color"], color)
        m.put(b.inputs["Roughness"], rough)
        m.put(b.inputs["Specular IOR Level"], spec)
        m.put(b.inputs["Metallic"], metal)
        if coat:
            m.put(b.inputs["Coat Weight"], coat)
            m.put(b.inputs["Coat Roughness"], 0.08)
        if sss:
            m.put(b.inputs["Subsurface Weight"], sss)
        if bump is not None:
            m.put(b.inputs["Normal"], bump)
        s = b.outputs[0]
        if glow is not None:
            e = m.n("Emission")
            m.put(e.inputs[0], glow)
            m.put(e.inputs[1], power)
            a = m.n("AddShader")
            m.t.links.new(s, a.inputs[0])
            m.t.links.new(e.outputs[0], a.inputs[1])
            s = a.outputs[0]
        return m.end(s, alpha)

    def light(m, color, power=1.0, alpha=None):  # a surface that only shines
        e = m.n("Emission")
        m.put(e.inputs[0], color)
        m.put(e.inputs[1], power)
        return m.end(e.outputs[0], alpha)

    def end(m, s, alpha=None):
        if alpha is not None:
            x = m.n("MixShader")
            t = m.n("BsdfTransparent")
            m.put(x.inputs[0], alpha)
            m.t.links.new(t.outputs[0], x.inputs[1])
            m.t.links.new(s, x.inputs[2])
            s = x.outputs[0]
        o = m.n("OutputMaterial")
        m.t.links.new(s, o.inputs[0])
        return m


# ---------- meshes
def link(o):
    bpy.context.scene.collection.objects.link(o)
    return o


class Mesh:
    """A mesh whose points and attributes can be replaced for every picture."""

    def __init__(s, name, mat=None, smooth=True):
        s.me = bpy.data.meshes.new(name)
        s.ob = link(bpy.data.objects.new(name, s.me))
        s.smooth = smooth
        if mat:
            s.me.materials.append(mat.mat if isinstance(mat, Mat) else mat)
        s.shape = None

    def faces(s, co, f):
        me = s.me
        me.clear_geometry()
        co = np.ascontiguousarray(co, "f4").reshape(-1, 3)
        f = np.ascontiguousarray(f, "i4")
        k = f.shape[1]
        me.vertices.add(len(co))
        me.vertices.foreach_set("co", co.ravel())
        me.loops.add(f.size)
        me.loops.foreach_set("vertex_index", f.ravel())
        me.polygons.add(len(f))
        me.polygons.foreach_set("loop_start", np.arange(0, f.size, k, dtype="i4"))
        if s.smooth:
            me.polygons.foreach_set("use_smooth", np.ones(len(f), bool))
        me.update(calc_edges=True)
        s.shape = (len(co), len(f))
        return s

    def grid(s, co, flip=False, keep=None):  # co: rows x columns x 3
        h, w = co.shape[:2]
        if s.shape == ("grid", h, w) and keep is None:
            s.me.vertices.foreach_set("co", np.ascontiguousarray(co, "f4").ravel())
            s.me.update()
            return s
        v = np.arange(h * w).reshape(h, w)
        f = np.stack([v[1:, :-1], v[1:, 1:], v[:-1, 1:], v[:-1, :-1]], -1)
        if flip:
            f = f[..., ::-1]
        f = f[keep] if keep is not None else f.reshape(-1, 4)
        s.faces(co, f)
        s.shape = ("grid", h, w)
        return s

    def attr(s, **k):
        for name, a in k.items():
            a = np.ascontiguousarray(a, "f4")
            vec = a.ndim > 1 and a.shape[-1] == 3 and a.size == 3 * len(s.me.vertices)
            q = s.me.attributes.get(name) or s.me.attributes.new(name, "FLOAT_VECTOR" if vec else "FLOAT", "POINT")
            q.data.foreach_set("vector" if vec else "value", a.ravel())
        return s

    def show(s, on):
        s.ob.hide_render = not on

    def shadows(s, on):
        s.ob.visible_shadow = on
        return s


def ball(level=2):
    """A unit sphere made of triangles."""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=level, radius=1.0)
    o = bpy.context.object
    me = o.data
    co = np.empty(len(me.vertices) * 3, "f4")
    me.vertices.foreach_get("co", co)
    f = np.empty(len(me.loops), "i4")
    me.loops.foreach_get("vertex_index", f)
    bpy.data.objects.remove(o)
    bpy.data.meshes.remove(me)
    return co.reshape(-1, 3), f.reshape(-1, 3)


def copies(shape, centers, radii, squash=None):
    """Many copies of one small shape in one mesh: points, faces, and the number of the copy at each point."""
    v, f = shape
    n = len(centers)
    r = np.asarray(radii, "f4").reshape(n, -1)
    if r.shape[1] == 1:
        r = np.repeat(r, 3, 1)
    co = v[None] * r[:, None] + np.asarray(centers, "f4")[:, None]
    fa = f[None] + (np.arange(n) * len(v))[:, None, None]
    return co.reshape(-1, 3), fa.reshape(-1, 3), np.repeat(np.arange(n), len(v))


# ---------- light, camera, picture
def sun(name, energy, to, color=(1, 1, 1), size=0.05):
    l = bpy.data.lights.new(name, "SUN")
    l.energy = energy
    l.angle = size
    l.color = color
    o = link(bpy.data.objects.new(name, l))
    o.rotation_euler = Vector(to).to_track_quat("Z", "Y").to_euler()
    return o


def area(name, energy, at, look, size, color=(1, 1, 1), size_y=None):
    l = bpy.data.lights.new(name, "AREA")
    l.energy = energy
    l.size = size
    l.color = color
    if size_y:
        l.shape = "RECTANGLE"
        l.size_y = size_y
    o = link(bpy.data.objects.new(name, l))
    o.location = at
    o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat("-Z", "Y").to_euler()
    return o


def point(name, energy, at, color=(1, 0.4, 0.1), size=0.3, shadow=True):
    l = bpy.data.lights.new(name, "POINT")
    l.energy = energy
    l.shadow_soft_size = size
    l.color = color
    l.use_shadow = shadow
    o = link(bpy.data.objects.new(name, l))
    o.location = at
    return o


class Camera:
    def __init__(s, clip=(0.05, 5000)):
        c = bpy.data.cameras.new("camera")
        s.ob = link(bpy.data.objects.new("camera", c))
        s.c = c
        c.sensor_width = 36
        c.clip_start, c.clip_end = clip
        bpy.context.scene.camera = s.ob

    def aim(s, at, look, width=None, lens=None, roll=0.0):
        """width: how many units the picture is wide at the place it looks at."""
        d = Vector(look) - Vector(at)
        s.ob.location = at
        q = d.to_track_quat("-Z", "Y").to_euler()
        s.ob.rotation_euler = q
        if roll:
            s.ob.rotation_euler.rotate_axis("Z", roll)
        s.c.lens = lens if lens else 36 * d.length / width


def world(color, strength):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    t = w.node_tree
    t.nodes.clear()
    b = t.nodes.new("ShaderNodeBackground")
    o = t.nodes.new("ShaderNodeOutputWorld")
    t.links.new(b.outputs[0], o.inputs[0])
    b.inputs[0].default_value = (*color, 1)
    b.inputs[1].default_value = strength
    return b


def clean():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    return bpy.context.scene


def setup(width, height, samples, bounces=3, transparent=12, black=True):
    sc = bpy.context.scene
    r, c = sc.render, sc.cycles
    r.engine = "CYCLES"
    c.device = "CPU"
    r.resolution_x, r.resolution_y, r.resolution_percentage = width, height, 100
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.04
    c.adaptive_min_samples = max(4, samples // 3)
    c.max_bounces = bounces
    c.diffuse_bounces = min(2, bounces)
    c.glossy_bounces = 2
    c.transmission_bounces = 2
    c.transparent_max_bounces = transparent
    c.use_denoising = True
    c.denoiser = "OPENIMAGEDENOISE"
    c.denoising_input_passes = "RGB_ALBEDO_NORMAL"
    c.denoising_prefilter = "FAST"
    c.sample_clamp_indirect = 4.0
    c.sample_clamp_direct = 0.0
    c.caustics_reflective = c.caustics_refractive = False
    c.blur_glossy = 1.0
    c.seed = 7
    c.use_animated_seed = False
    r.film_transparent = black
    r.use_persistent_data = False
    r.threads_mode = "AUTO"
    try:
        c.denoising_quality = "BALANCED"
    except Exception:
        pass
    s = r.image_settings
    s.file_format = "OPEN_EXR"
    s.color_mode = "RGBA"
    s.color_depth = "16"
    s.exr_codec = "DWAA"
    sc.view_settings.view_transform = "Raw"
    sc.render.use_compositing = False
    sc.render.use_sequencer = False
    return sc


def picture(path):
    bpy.context.scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)
