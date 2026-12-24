"""Small helpers for Blender (bpy): meshes from numpy, ropes, cameras, light, and granite."""

import math

import bpy
import numpy as np
from mathutils import Vector


def start(w=1600, h=1000, samples=64):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    r = sc.render
    r.engine = 'CYCLES'
    r.resolution_x, r.resolution_y = w, h
    r.film_transparent = True
    r.use_persistent_data = True
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGBA'
    r.threads_mode = 'AUTO'
    c = sc.cycles
    c.device = 'CPU'
    c.samples = samples
    c.use_adaptive_sampling = True
    c.adaptive_threshold = 0.02
    c.use_denoising = True
    c.max_bounces = 6
    c.diffuse_bounces = 3
    c.glossy_bounces = 3
    c.transmission_bounces = 4
    c.transparent_max_bounces = 8
    c.caustics_reflective = c.caustics_refractive = False
    c.seed = 7
    v = sc.view_settings
    v.view_transform = 'AgX'
    v.look = 'AgX - Medium High Contrast'
    return sc


# ---------- meshes
def mesh(name, v, faces, mat=None, smooth=True, mats=None, face_mat=None):
    v = np.asarray(v, 'f4')
    m = bpy.data.meshes.new(name)
    if isinstance(faces, np.ndarray):
        n, k = faces.shape
        m.vertices.add(len(v))
        m.vertices.foreach_set('co', v.ravel())
        m.loops.add(n * k)
        m.loops.foreach_set('vertex_index', faces.ravel().astype('i4'))
        m.polygons.add(n)
        m.polygons.foreach_set('loop_start', np.arange(0, n * k, k, dtype='i4'))
        m.update(calc_edges=True)
    else:
        m.from_pydata([tuple(map(float, q)) for q in v], [], [list(map(int, f)) for f in faces])
        m.update()
    m.polygons.foreach_set('use_smooth', np.full(len(m.polygons), bool(smooth)))
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    for q in mats or ([mat] if mat else []):
        m.materials.append(q)
    if face_mat is not None:
        m.polygons.foreach_set('material_index', np.asarray(face_mat, 'i4'))
    return o


def move(o, v):
    """New places for the points of a mesh that stands already."""
    o.data.vertices.foreach_set('co', np.asarray(v, 'f4').ravel())
    o.data.update()


def subdivide(o, levels=1):
    q = o.modifiers.new('sub', 'SUBSURF')
    q.levels = q.render_levels = levels
    return o


def thick(o, t, offset=1):
    q = o.modifiers.new('thick', 'SOLIDIFY')
    q.thickness = t
    q.offset = offset
    return o


def bevel(o, w, n=2):
    q = o.modifiers.new('bevel', 'BEVEL')
    q.width = w
    q.segments = n
    q.limit_method = 'ANGLE'
    return o


def spline(P, n=8, closed=False):
    """A smooth line (Catmull-Rom) through the points, n steps between two of them."""
    P = np.asarray(P, float)
    if closed:
        Q = np.concatenate([P[-1:], P, P[:2]])
    else:
        Q = np.concatenate([2 * P[:1] - P[1:2], P, 2 * P[-1:] - P[-2:-1]])
    out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1 : i + 3]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(
                0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3)
            )
    if not closed:
        out.append(Q[-2])
    return np.array(out)


def frames(P, closed=False, up=(0, 0, 1)):
    """Two directions square to a line at every point of it, without sudden turns."""
    P = np.asarray(P, float)
    T = np.roll(P, -1, 0) - np.roll(P, 1, 0) if closed else np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
    u = np.asarray(up, float)
    if abs(T[0] @ u) > 0.95:
        u = np.array([1.0, 0, 0]) if abs(T[0][0]) < 0.9 else np.array([0, 1.0, 0])
    N = [np.cross(T[0], u)]
    N[0] /= np.linalg.norm(N[0])
    for i in range(1, len(P)):
        n = N[-1] - T[i] * (N[-1] @ T[i])
        N.append(n / (np.linalg.norm(n) + 1e-12))
    N = np.array(N)
    return T, N, np.cross(T, N)


def tube(P, r, n=10, closed=False, caps=True):
    P = np.asarray(P, float)
    T, N, B = frames(P, closed)
    r = np.broadcast_to(np.asarray(r, float), (len(P),))
    a = np.arange(n) / n * 2 * math.pi
    ring = N[:, None] * np.cos(a)[None, :, None] + B[:, None] * np.sin(a)[None, :, None]
    v = (P[:, None] + ring * r[:, None, None]).reshape(-1, 3)
    f = []
    m = len(P)
    for i in range(m if closed else m - 1):
        j = (i + 1) % m
        for k in range(n):
            q = (k + 1) % n
            f.append((i * n + k, i * n + q, j * n + q, j * n + k))
    if caps and not closed:
        f.append(tuple(range(n))[::-1])
        f.append(tuple((m - 1) * n + k for k in range(n)))
    return v, f


def band(P, wide, w, t, closed=False):
    """A strap: along the line P, wide in the direction `wide` (one, or one for each point), w wide and t thick."""
    P = np.asarray(P, float)
    T = np.roll(P, -1, 0) - np.roll(P, 1, 0) if closed else np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True) + 1e-12
    W = np.broadcast_to(np.asarray(wide, float), P.shape).copy()
    W -= T * (W * T).sum(1, keepdims=True)
    W /= np.linalg.norm(W, axis=1, keepdims=True) + 1e-12
    N = np.cross(T, W)
    w = np.broadcast_to(np.asarray(w, float), (len(P),))[:, None] / 2
    c = [P + W * w + N * t / 2, P - W * w + N * t / 2, P - W * w - N * t / 2, P + W * w - N * t / 2]
    v = np.stack(c, 1).reshape(-1, 3)
    m = len(P)
    f = []
    for i in range(m if closed else m - 1):
        j = (i + 1) % m
        for k in range(4):
            q = (k + 1) % 4
            f.append((i * 4 + k, i * 4 + q, j * 4 + q, j * 4 + k))
    if not closed:
        f += [(3, 2, 1, 0), tuple((m - 1) * 4 + k for k in range(4))]
    return v, f


def box(w, d, h):
    v = np.array(
        [
            (x, y, z)
            for z in (-h / 2, h / 2)
            for x, y in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))
        ]
    )
    return v, [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]


def turned(profile, n=24):
    """A body of revolution about z: profile is a list of (radius, z)."""
    a = np.arange(n) / n * 2 * math.pi
    v = np.array([(r * math.cos(t), r * math.sin(t), z) for r, z in profile for t in a])
    f = [
        (i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k)
        for i in range(len(profile) - 1)
        for k in range(n)
    ]
    if profile[0][0] > 1e-6:
        f.append(tuple(range(n))[::-1])
    if profile[-1][0] > 1e-6:
        f.append(tuple((len(profile) - 1) * n + k for k in range(n)))
    return v, f


def join(parts):
    """Several (points, faces) as one."""
    V, F, n = [], [], 0
    for v, f in parts:
        V.append(np.asarray(v, float))
        F += [tuple(i + n for i in q) for q in f]
        n += len(v)
    return np.concatenate(V), F


def turn(x=0, y=0, z=0):
    """Turns about x, then y, then z, in degrees."""
    a, b, c = np.radians([x, y, z])
    X = np.array([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
    Y = np.array([[math.cos(b), 0, math.sin(b)], [0, 1, 0], [-math.sin(b), 0, math.cos(b)]])
    Z = np.array([[math.cos(c), -math.sin(c), 0], [math.sin(c), math.cos(c), 0], [0, 0, 1]])
    return Z @ Y @ X


# ---------- materials
class Nodes:
    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.t = self.m.node_tree
        self.t.nodes.clear()

    def n(self, kind, **a):
        o = self.t.nodes.new('ShaderNode' + kind)
        for k, v in a.items():
            setattr(o, k, v)
        return o

    def put(self, v, s):
        if hasattr(v, 'is_output'):
            self.t.links.new(v, s)
        elif isinstance(v, (int, float)):
            s.default_value = v
        elif len(v) == 3 and s.type == 'RGBA':
            s.default_value = (*v, 1)
        else:
            s.default_value = v

    def math(self, op, a, b=None, c=None, clamp=False):
        o = self.n('Math', operation=op, use_clamp=clamp)
        for s, v in zip(o.inputs, (a, b, c)):
            if v is not None:
                self.put(v, s)
        return o.outputs[0]

    def mix(self, f, a, b, mode='MIX'):
        o = self.n('Mix', data_type='RGBA', blend_type=mode, clamp_factor=True)
        self.put(f, o.inputs[0])
        self.put(a, o.inputs[6])
        self.put(b, o.inputs[7])
        return o.outputs[2]

    def at(self, kind='Object', scale=(1, 1, 1), turn=(0, 0, 0), attr=None):
        if attr:
            c = self.n('Attribute', attribute_name=attr).outputs['Vector']
        else:
            c = self.n('TexCoord').outputs[kind]
        m = self.n('Mapping')
        self.put(c, m.inputs[0])
        m.inputs['Scale'].default_value = scale
        m.inputs['Rotation'].default_value = turn
        return m.outputs[0]

    def noise(self, where, scale, detail=6, rough=0.55, warp=0):
        o = self.n('TexNoise')
        self.put(where, o.inputs['Vector'])
        o.inputs['Scale'].default_value = scale
        o.inputs['Detail'].default_value = detail
        o.inputs['Roughness'].default_value = rough
        o.inputs['Distortion'].default_value = warp
        return o.outputs[0]

    def cells(self, where, scale, feature='F1', out='Distance', rand=1):
        o = self.n('TexVoronoi', feature=feature)
        self.put(where, o.inputs['Vector'])
        o.inputs['Scale'].default_value = scale
        o.inputs['Randomness'].default_value = rand
        return o.outputs[out]

    def ramp(self, v, a, b, lo=0.0, hi=1.0):
        o = self.n('MapRange', clamp=True, interpolation_type='SMOOTHSTEP')
        self.put(v, o.inputs[0])
        for i, q in enumerate((a, b, lo, hi)):
            o.inputs[1 + i].default_value = q
        return o.outputs[0]

    def bump(self, h, strength=0.5, dist=0.01, normal=None):
        o = self.n('Bump')
        o.inputs['Strength'].default_value = strength
        o.inputs['Distance'].default_value = dist
        self.put(h, o.inputs['Height'])
        if normal is not None:
            self.put(normal, o.inputs['Normal'])
        return o.outputs[0]

    def done(self, color, rough=0.6, normal=None, metal=0.0, **more):
        b = self.n('BsdfPrincipled')
        self.put(color, b.inputs['Base Color'])
        self.put(rough, b.inputs['Roughness'])
        self.put(metal, b.inputs['Metallic'])
        if normal is not None:
            self.put(normal, b.inputs['Normal'])
        for k, v in more.items():
            self.put(v, b.inputs[k.replace('_', ' ')])
        o = self.n('OutputMaterial')
        self.t.links.new(b.outputs[0], o.inputs[0])
        return self.m


def plain(name, color, rough=0.6, metal=0.0, **more):
    return Nodes(name).done(color, rough, metal=metal, **more)


def hexcol(h):
    """#rrggbb as linear light"""
    c = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(q / 12.92 if q <= 0.04045 else ((q + 0.055) / 1.055) ** 2.4 for q in c)


def cloth(name, color, weave=900, fold=0.0, second=None, rough=0.85):
    q = Nodes(name)
    w = q.at('Object')
    c = q.mix(
        q.ramp(q.noise(w, 7, 5), 0.35, 0.7), tuple(v * 0.86 for v in color), tuple(min(1, v * 1.1) for v in color)
    )
    if second:
        c = q.mix(q.ramp(q.noise(w, 30, 2), 0.5, 0.56), c, second)
    h = q.math('MULTIPLY', q.noise(w, weave, 2), 0.25)
    if fold:
        h = q.math('ADD', h, q.math('MULTIPLY', q.noise(w, 16, 3, 0.5, 1.5), fold * 10))
    return q.done(c, rough, q.bump(h, 0.35, 0.004), Sheen_Weight=0.25)


# ---------- light and camera
def world(sky=(0.55, 0.68, 0.9), strength=0.8, ground=(0.30, 0.28, 0.24)):
    """Soft light: sky above, the warm ground below."""
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    t = w.node_tree
    b = t.nodes['Background']
    c = t.nodes.new('ShaderNodeTexCoord')
    s = t.nodes.new('ShaderNodeSeparateXYZ')
    r = t.nodes.new('ShaderNodeMapRange')
    r.interpolation_type = 'SMOOTHSTEP'
    r.inputs[1].default_value, r.inputs[2].default_value = -0.12, 0.25
    m = t.nodes.new('ShaderNodeMix')
    m.data_type = 'RGBA'
    m.inputs[6].default_value = (*ground, 1)
    m.inputs[7].default_value = (*sky, 1)
    t.links.new(c.outputs['Generated'], s.inputs[0])
    t.links.new(s.outputs[2], r.inputs[0])
    t.links.new(r.outputs[0], m.inputs[0])
    t.links.new(m.outputs[2], b.inputs[0])
    b.inputs[1].default_value = strength
    return w


def sun(toward, energy=4.0, angle=0.6, color=(1, 0.93, 0.82)):
    """toward: the direction to the sun."""
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy = energy
    l.angle = math.radians(angle)
    l.color = color
    o = bpy.data.objects.new('sun', l)
    o.rotation_euler = Vector(toward).to_track_quat('Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    return o


def camera(at, to, fov=45.0, focus=None, fstop=None, shift=(0, 0)):
    """fov: across the width, in degrees."""
    c = bpy.data.cameras.new('cam')
    o = bpy.data.objects.new('cam', c)
    sc = bpy.context.scene
    sc.collection.objects.link(o)
    sc.camera = o
    c.sensor_width = 36
    c.lens = 18 / math.tan(math.radians(fov / 2))
    c.clip_start, c.clip_end = 0.02, 3000
    c.shift_x, c.shift_y = shift
    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()
    if fstop:
        c.dof.use_dof = True
        c.dof.focus_distance = focus if focus else (Vector(to) - Vector(at)).length
        c.dof.aperture_fstop = fstop
    bpy.context.view_layer.update()
    return o


def project(p, cam=None):
    """Where a point of the scene is in the picture: from the left and from the top, 0 to 1."""
    from bpy_extras.object_utils import world_to_camera_view as w

    sc = bpy.context.scene
    q = w(sc, cam or sc.camera, Vector([float(v) for v in p]))
    return q.x, 1 - q.y, q.z


def shoot(path, box=None, samples=None):
    """Render. box: only this part of the picture (left, top, right, bottom in 0 to 1), saved alone."""
    sc = bpy.context.scene
    r = sc.render
    r.use_border = r.use_crop_to_border = box is not None
    if box is not None:
        r.border_min_x, r.border_max_x = box[0], box[2]
        r.border_min_y, r.border_max_y = 1 - box[3], 1 - box[1]
    if samples:
        sc.cycles.samples = samples
    r.filepath = str(path)
    bpy.ops.render.render(write_still=True)


from kit_np import fbm, smooth, value_noise  # noqa: E402,F401
