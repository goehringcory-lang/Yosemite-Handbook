"""Yosemite Valley from any place in the air, in Blender: three pictures of light that mix.py joins.

valley_view.py GROUND PARK_DEM.npz OUT WIDTH SAMPLES [sun sky far]
sun: light from the sun. sky: soft light from everywhere. far: the distance of every point.
VIEW (environment)  east, north, height (meters), bearing, pitch, field of view, height by width, angle of the ground
SUN (environment)   bearing and height of the sun
"""

import sys, math, time, numpy as np, bpy
from mathutils import Vector
from scipy import ndimage as N

data, park, out, W, SPP = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
PASS = sys.argv[6:] or ['sun', 'sky', 'far']  # far comes last
T0 = time.time()
say = lambda *a: print(*a, round(time.time() - T0, 1), 's', flush=True)
import os

CE, CN, CZ, BEAR, PITCH, FOV, RATIO, WIDE = map(
    float, os.environ['VIEW'].split()
)  # east, north, height, bearing, pitch, field of view, height by width, angle of ground that is loaded
near = np.load(f'{data}/near5.npy')
wall = np.load(f'{data}/wall2.npy')
sat = np.load(f'{data}/color10.npy')
chm = np.load(f'{data}/trees4.npy').astype('f4')
NX, NY, WX, WY, SX, SY = 261000.0, 4189000.0, 264000.0, 4182400.0, 256500.0, 4199990.0
f = np.load(park)
far = f['z'].astype('f4')
FX, FY = float(f['x0']), float(f['y1'])
rng = np.random.default_rng(7)
fw = np.array([math.sin(math.radians(BEAR)), math.cos(math.radians(BEAR))])


def cone(E, Nn, edge=0.35):  # in front of the camera, with a margin
    dx, dy = E - CE, Nn - CN
    a = dx * fw[0] + dy * fw[1]
    b = np.abs(dx * fw[1] - dy * fw[0])
    return (a > -300) & (b < a * math.tan(math.radians(WIDE / 2)) * 1.06 + edge * 1000)


sag = lambda E, Nn: ((E - CE) ** 2 + (Nn - CN) ** 2) / 2 / 6371000 * 0.87  # the curve of the earth
# ---------- the ground, in blocks of 320 m: 2 m squares on the walls, 5 m near, wider far away
gy, gx = np.gradient(near, 5.0)
slope = np.hypot(gx, gy)
flat = np.clip((1.1 - N.maximum_filter(slope, 3)) / 0.5, 0, 1)
V, Q, M, n0 = [], [], [], 0


def add(E, Nn, z, c):
    """one block with its own normals and a skirt that hides the seams"""
    global n0
    h, w = z.shape
    a, b = np.gradient(z, c)
    nn = np.stack([-b, a, np.ones_like(z)], -1)
    nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
    nn = nn[1:-1, 1:-1]
    z = z[1:-1, 1:-1]
    E = E[1:-1]
    Nn = Nn[1:-1]
    h -= 2
    w -= 2
    pad = lambda q: np.pad(q, 1, mode='edge')
    XX, YY = np.meshgrid(E, Nn)
    zz = z - sag(XX, YY)
    zz = pad(zz)
    zz[[0, -1]] -= c * 5
    zz[1:-1, [0, -1]] -= c * 5
    P = np.stack([(pad(XX) - CE) / 1000, (pad(YY) - CN) / 1000, zz / 1000], -1)
    V.append(P.reshape(-1, 3).astype('f4'))
    M.append(np.pad(nn, ((1, 1), (1, 1), (0, 0)), mode='edge').reshape(-1, 3).astype('f4'))
    v = np.arange((h + 2) * (w + 2)).reshape(h + 2, w + 2) + n0
    Q.append(np.stack([v[1:, :-1], v[1:, 1:], v[:-1, 1:], v[:-1, :-1]], -1).reshape(-1, 4).astype('i4'))
    n0 += (h + 2) * (w + 2)


B = 64
count = {}
for j in range(0, near.shape[0] - B - 9, B):
    for i in range(0, near.shape[1] - B - 9, B):
        E0, N0 = NX + (i + B / 2) * 5, NY - (j + B / 2) * 5
        d = math.hypot(E0 - CE, N0 - CN) / 1000
        inside = bool(cone(E0, N0, 0.7))
        s = (1 if d < 9 else 2 if d < 16 else 4) if inside else 8
        steep = np.percentile(slope[j : j + B, i : i + B], 97) > 1.5
        jw, iw = (WY - (NY - j * 5)) / 2, (NX + i * 5 - WX) / 2
        if (
            inside
            and steep
            and d < 9.5
            and jw >= 3
            and iw >= 3
            and jw + 168 < wall.shape[0]
            and iw + 168 < wall.shape[1]
        ):
            # from the first to the last point of the block beside it, so that neighbors meet without a gap
            jj, ii = np.arange(-1, 162) + jw + 0.75, np.arange(-1, 162) + iw + 0.75
            z2 = N.map_coordinates(
                wall[int(jw) - 2 : int(jw) + 166, int(iw) - 2 : int(iw) + 166],
                np.meshgrid(jj - int(jw) + 2, ii - int(iw) + 2, indexing='ij'),
                order=1,
                mode='nearest',
            )
            y, x = ((jj + 0.5) * 2 + (NY - WY)) / 5 - 0.5, ((ii + 0.5) * 2 + (WX - NX)) / 5 - 0.5
            gj, gi = np.meshgrid(y, x, indexing='ij')
            k = N.map_coordinates(flat, [gj, gi], order=1, mode='nearest')
            z5 = N.map_coordinates(near, [gj, gi], order=1, mode='nearest')
            z = z2 * (1 - k) + z5 * k
            add(WX + (ii + 0.5) * 2, WY - (jj + 0.5) * 2, z.astype('f4'), 2.0)
            count['2 m'] = count.get('2 m', 0) + 1
            continue
        jj = j + np.arange(-s, B + 2 * s, s) + s // 2
        ii = i + np.arange(-s, B + 2 * s, s) + s // 2
        jj = jj.clip(0, near.shape[0] - 1)
        ii = ii.clip(0, near.shape[1] - 1)
        add(NX + (ii + 0.5) * 5, NY - (jj + 0.5) * 5, near[np.ix_(jj, ii)], 5.0 * s)
        count[f'{5 * s} m'] = count.get(f'{5 * s} m', 0) + 1
B = 64
for j in range(0, far.shape[0] - B - 9, B):
    for i in range(0, far.shape[1] - B - 9, B):
        E0, N0 = FX + (i + B / 2) * 30, FY - (j + B / 2) * 30
        d = math.hypot(E0 - CE, N0 - CN) / 1000
        inside = bool(cone(E0, N0, 2.0))
        if (not inside and d > 24) or (NX + 1000 < E0 < NX + 22500 and NY - 16000 < N0 < NY - 1000):
            continue
        s = 1 if inside else 4
        jj = (j + np.arange(-s, B + 2 * s, s) + s // 2).clip(0, far.shape[0] - 1)
        ii = (i + np.arange(-s, B + 2 * s, s) + s // 2).clip(0, far.shape[1] - 1)
        EE, NN_ = FX + (ii + 0.5) * 30, FY - (jj + 0.5) * 30
        z = far[np.ix_(jj, ii)].copy()
        a, b = np.meshgrid(EE, NN_)
        under = (a > NX + 60) & (a < NX + 23440) & (b < NY - 60) & (b > NY - 16940)
        z[under] -= 60
        add(EE, NN_, z, 30.0 * s)
        count[f'far {30 * s} m'] = count.get(f'far {30 * s} m', 0) + 1
V, Q, M = np.concatenate(V), np.concatenate(Q), np.concatenate(M)
say('ground', count, len(V), 'points')
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
m = bpy.data.meshes.new('ground')
m.vertices.add(len(V))
m.vertices.foreach_set('co', V.ravel())
m.loops.add(Q.size)
m.loops.foreach_set('vertex_index', Q.ravel())
m.polygons.add(len(Q))
m.polygons.foreach_set('loop_start', np.arange(0, Q.size, 4, dtype='i4'))
m.polygons.foreach_set('use_smooth', np.ones(len(Q), bool))
m.update(calc_edges=True)
m.normals_split_custom_set_from_vertices(M)
land = bpy.data.objects.new('ground', m)
sc.collection.objects.link(land)
del V, Q, M
say('mesh')
# ---------- the camera
cam = bpy.data.cameras.new('c')
co = bpy.data.objects.new('c', cam)
sc.collection.objects.link(co)
sc.camera = co
cam.sensor_width = 36
cam.lens = 18 / math.tan(math.radians(FOV / 2))
cam.clip_end = 1000
cam.clip_start = 0.02
p = math.radians(PITCH)
look = Vector((fw[0] * math.cos(p), fw[1] * math.cos(p), math.sin(p)))
co.location = (0, 0, CZ / 1000)
co.rotation_euler = look.to_track_quat('-Z', 'Y').to_euler()
# ---------- the trees: one at every top of the canopy map that the camera can see
top = (chm == N.maximum_filter(chm, 3)) & (chm >= 4) | (chm >= 3) & (rng.random(chm.shape) < 0.42)
jj, ii = np.nonzero(top)
j4 = jj + rng.uniform(-0.4, 0.4, len(jj))
i4 = ii + rng.uniform(-0.4, 0.4, len(ii))
E, Nn = NX + (i4 + 0.5) * 4, NY - (j4 + 0.5) * 4
h = chm[jj, ii]
k = cone(E, Nn, 0.1)
E, Nn, h = E[k], Nn[k], h[k]
d = np.hypot(E - CE, Nn - CN)
k = (d < 15000) & (d > 250) & (rng.random(len(d)) < np.minimum(1, (6500 / d) ** 1.5))
E, Nn, h, d = E[k], Nn[k], h[k], d[k]
at = lambda g, E, Nn, x0, y0, c, o=1: N.map_coordinates(
    g, [(y0 - Nn) / c - 0.5, (E - x0) / c - 0.5], order=o, mode='nearest'
)
z = at(near, E, Nn, NX, NY, 5.0)
steep = at(slope, E, Nn, NX, NY, 5.0)
k = steep < 1.9
E, Nn, h, d, z = E[k], Nn[k], h[k], d[k], z[k]
HALF = max(0.72, math.radians(WIDE / 2) + 0.05)
az = np.linspace(-HALF, HALF, 3000)
r = np.exp(np.linspace(math.log(200), math.log(16000), 3000))
b0 = math.radians(BEAR)
hor = np.empty((3000, 3000), 'f4')
for i, a in enumerate(az):
    e_, n_ = CE + r * math.sin(b0 + a), CN + r * math.cos(b0 + a)
    hor[i] = np.maximum.accumulate((at(near, e_, n_, NX, NY, 5.0) - CZ) / r)
a = (np.arctan2(E - CE, Nn - CN) - b0 + math.pi) % (2 * math.pi) - math.pi
ia = ((a + HALF) / 2 / HALF * 3000).astype(int).clip(0, 2999)
ir = ((np.log(d) - math.log(200)) / (math.log(16000) - math.log(200)) * 3000).astype(int).clip(3, 2999) - 3
grow = np.maximum(1, (d / 6500)) ** 0.7
th = (h * 1.12 + 5 + rng.normal(0, 2.5, len(h))).clip(6, 68) * grow
k = (z + th - CZ) / d > hor[ia, ir] - 0.0006
E, Nn, h, d, z, th = E[k], Nn[k], h[k], d[k], z[k], th[k]
say('trees', len(E), 'heights', np.percentile(th, [5, 50, 95]).round())


def tree(name, seed, slim):
    """a conifer 1 unit high: rings of drooping branches with ragged edges"""
    q = np.random.default_rng(seed)
    vs, fs, sh = [], [], []
    L = 11
    for l in range(L):
        t = l / L
        y0 = 0.10 + 0.86 * t
        R = slim * (1 - t) ** 0.82 * q.uniform(0.82, 1.15) + 0.006
        n = 9
        ph = q.uniform(0, 6.28)
        c = len(vs)
        lift = 0.115 * (1 - 0.45 * t)
        vs.append((0, 0, min(1.0, y0 + lift)))
        sh.append(0.55 + 0.5 * t)
        for s in range(2 * n):
            tip_ = s % 2 == 0
            rr = R * (q.uniform(0.85, 1.2) if tip_ else q.uniform(0.42, 0.62))
            a_ = ph + s * math.pi / n + q.uniform(-0.1, 0.1)
            vs.append((rr * math.cos(a_), rr * math.sin(a_), y0 - (0.030 * (1 - t) if tip_ else -0.012)))
            sh.append((0.95 if tip_ else 0.42) + 0.25 * t)
        fs += [(c, c + 1 + s, c + 1 + (s + 1) % (2 * n)) for s in range(2 * n)]
    c = len(vs)
    vs += [(0.012 * math.cos(a_), 0.012 * math.sin(a_), z_) for z_ in (-0.06, 0.3) for a_ in (0, 2.1, 4.2)]
    sh += [0.5] * 6
    fs += [(c + s, c + (s + 1) % 3, c + 3 + s) for s in range(3)] + [
        (c + (s + 1) % 3, c + 3 + (s + 1) % 3, c + 3 + s) for s in range(3)
    ]
    me = bpy.data.meshes.new(name)
    me.from_pydata(vs, [], fs)
    A = me.color_attributes.new(name='sh', type='FLOAT_COLOR', domain='POINT')
    A.data.foreach_set('color', np.repeat(np.array(sh, 'f4'), 4))
    me.materials.append(LEAF)
    return bpy.data.objects.new(name, me)


# ---------- what things look like
def nodes(m):
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()

    def n(k, **a):
        o = t.nodes.new('ShaderNode' + k)
        for p_, v in a.items():
            setattr(o, p_, v)
        return o

    def m_(op, a, b=None, c=None, clamp=False):
        o = n('Math', operation=op, use_clamp=clamp)
        for s, v in enumerate((a, b, c)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                o.inputs[s].default_value = v
            else:
                t.links.new(v, o.inputs[s])
        return o.outputs[0]

    def mix(f_, a, b, mode='MIX'):
        o = n('Mix', data_type='RGBA', blend_type=mode, clamp_factor=True)
        for s, v in ((o.inputs[0], f_), (o.inputs[6], a), (o.inputs[7], b)):
            if hasattr(v, 'is_output'):
                t.links.new(v, s)
            elif isinstance(v, (int, float)):
                s.default_value = v
            else:
                s.default_value = (*v, 1)
        return o.outputs[2]

    return t, n, m_, mix, t.links.new


LEAF = bpy.data.materials.new('leaf')
t, n, m_, mix, L_ = nodes(LEAF)
c = n('Attribute', attribute_name='tint', attribute_type='INSTANCER')
s = n('Attribute', attribute_name='sh', attribute_type='GEOMETRY')
g = n('VectorMath', operation='MULTIPLY')
L_(c.outputs['Color'], g.inputs[0])
L_(s.outputs['Color'], g.inputs[1])
b = n('BsdfDiffuse')
L_(g.outputs[0], b.inputs[0])
tr = n('BsdfTranslucent')
L_(g.outputs[0], tr.inputs[0])
mx = n('MixShader')
mx.inputs[0].default_value = 0.18
L_(b.outputs[0], mx.inputs[1])
L_(tr.outputs[0], mx.inputs[2])
o = n('OutputMaterial')
L_(mx.outputs[0], o.inputs[0])
kinds = bpy.data.collections.new('kinds')
KN = 6
for i in range(KN):
    kinds.objects.link(tree(f'k{i}', 20 + i, (0.13, 0.15, 0.17, 0.145, 0.19, 0.12)[i]))
pm = bpy.data.meshes.new('spots')
pm.vertices.add(len(E))
pm.vertices.foreach_set(
    'co', np.stack([(E - CE) / 1000, (Nn - CN) / 1000, (z - sag(E, Nn)) / 1000], -1).astype('f4').ravel()
)
wide = th * rng.uniform(0.85, 1.25, len(th)) * np.maximum(1, (22 / th)) ** 0.4


def attr(name, kind, a):
    q = pm.attributes.new(name, kind, 'POINT')
    q.data.foreach_set(
        {'FLOAT': 'value', 'INT': 'value', 'FLOAT_VECTOR': 'vector', 'FLOAT_COLOR': 'color'}[kind], a.ravel()
    )


attr('size', 'FLOAT_VECTOR', (np.stack([wide, wide, th], -1) / 1000).astype('f4'))
attr(
    'turn',
    'FLOAT_VECTOR',
    np.stack([rng.normal(0, 0.03, len(E)), rng.normal(0, 0.03, len(E)), rng.uniform(0, 6.28, len(E))], -1).astype('f4'),
)
attr('kind', 'INT', rng.integers(0, KN, len(E)).astype('i4'))
sc_ = np.stack([at(sat[..., c].astype('f4'), E, Nn, SX, SY, 10.0) for c in range(3)], -1) / 1e4
u = rng.random(len(E))[:, None]
green = np.array([0.030, 0.050, 0.020]) * (1 - u) + np.array([0.062, 0.082, 0.034]) * u
dead = rng.random(len(E))[:, None] < 0.025
tint = np.where(dead, [0.17, 0.14, 0.11], green * 0.7 + sc_.clip(0, 0.16) * 0.42) * rng.uniform(0.8, 1.2, (len(E), 1))
attr('tint', 'FLOAT_COLOR', np.concatenate([tint, np.ones((len(E), 1))], -1).astype('f4'))
spots = bpy.data.objects.new('spots', pm)
sc.collection.objects.link(spots)
G = bpy.data.node_groups.new('forest', 'GeometryNodeTree')
G.interface.new_socket('Geometry', in_out='INPUT', socket_type='NodeSocketGeometry')
G.interface.new_socket('Geometry', in_out='OUTPUT', socket_type='NodeSocketGeometry')
gi, go = G.nodes.new('NodeGroupInput'), G.nodes.new('NodeGroupOutput')
ip = G.nodes.new('GeometryNodeInstanceOnPoints')
ci = G.nodes.new('GeometryNodeCollectionInfo')
ci.inputs['Collection'].default_value = kinds
ci.inputs['Separate Children'].default_value = True
ci.inputs['Reset Children'].default_value = True


def named(name, kind):
    q = G.nodes.new('GeometryNodeInputNamedAttribute')
    q.data_type = kind
    q.inputs['Name'].default_value = name
    return [s for s in q.outputs if s.enabled and s.name == 'Attribute'][0]


l = G.links.new
l(gi.outputs[0], ip.inputs['Points'])
l(ci.outputs[0], ip.inputs['Instance'])
ip.inputs['Pick Instance'].default_value = True
l(named('kind', 'INT'), ip.inputs['Instance Index'])
l(named('size', 'FLOAT_VECTOR'), ip.inputs['Scale'])
l(named('turn', 'FLOAT_VECTOR'), ip.inputs['Rotation'])
l(ip.outputs[0], go.inputs[0])
spots.modifiers.new('forest', 'NODES').node_group = G
say('forest')


# the ground: satellite color, and granite with streaks on the walls
def image(name, a):
    h_, w_ = a.shape[:2]
    im = bpy.data.images.new(name, w_, h_, float_buffer=False, is_data=True)
    b_ = np.ones((h_, w_, 4), 'f4')
    b_[..., :3] = a
    im.pixels.foreach_set(b_[::-1].ravel())
    im.update()
    return im


rgb = (sat[..., :3] / 1e4 * 2.0).clip(0, 1)
nd = ((sat[..., 3].astype('f4') - sat[..., 0]) / (sat[..., 3].astype('f4') + sat[..., 0] + 1)).clip(0, 1)
SAT = image('sat', np.sqrt(rgb))
ND = image('nd', np.repeat(nd[..., None], 3, -1))
ROCK = bpy.data.materials.new('rock')
t, n, m_, mix, L_ = nodes(ROCK)
geo = n('NewGeometry')
xyz = n('SeparateXYZ')
L_(geo.outputs['Position'], xyz.inputs[0])


def pic(im):
    c_ = n('CombineXYZ')
    L_(m_('MULTIPLY_ADD', xyz.outputs[0], 1 / 52.5, (CE - SX) / 52500), c_.inputs[0])
    L_(m_('MULTIPLY_ADD', xyz.outputs[1], 1 / 34.99, (CN - (SY - 34990)) / 34990), c_.inputs[1])
    o_ = n('TexImage', image=im, extension='EXTEND', interpolation='Cubic')
    L_(c_.outputs[0], o_.inputs[0])
    return o_.outputs[0]


def noise(s_, detail=6, sz=(1, 1, 1), rough=0.6):
    o_ = n('TexNoise')
    o_.inputs['Scale'].default_value = s_
    o_.inputs['Detail'].default_value = detail
    o_.inputs['Roughness'].default_value = rough
    mp = n('Mapping')
    L_(geo.outputs['Position'], mp.inputs[0])
    mp.inputs['Scale'].default_value = sz
    L_(mp.outputs[0], o_.inputs[0])
    return o_.outputs[0]


def ramp(v, a, b_):
    o_ = n('MapRange', clamp=True, interpolation_type='SMOOTHSTEP')
    L_(v, o_.inputs[0])
    o_.inputs[1].default_value = a
    o_.inputs[2].default_value = b_
    return o_.outputs[0]


sq = pic(SAT)
s2 = n('VectorMath', operation='MULTIPLY')
L_(sq, s2.inputs[0])
L_(sq, s2.inputs[1])
base = s2.outputs[0]
green = ramp(pic(ND), 0.30, 0.55)
nz = n('SeparateXYZ')
L_(geo.outputs['Normal'], nz.inputs[0])
steep_ = m_('SUBTRACT', 1.0, ramp(nz.outputs[2], 0.40, 0.72))
streak = noise(16, 7, (1, 1, 0.075), 0.66)
fine = noise(70, 5, (1, 1, 0.16), 0.62)
blot = noise(4.5, 7, (1, 1, 0.5), 0.6)
gran = mix(ramp(streak, 0.33, 0.62), (0.25, 0.235, 0.22), (0.60, 0.565, 0.51))
gran = mix(m_('MULTIPLY', ramp(fine, 0.56, 0.42), 0.55), gran, (0.20, 0.19, 0.185))
gran = mix(m_('MULTIPLY', ramp(blot, 0.50, 0.68), 0.42), gran, (0.52, 0.41, 0.29))
gran = mix(m_('MULTIPLY', ramp(noise(9, 8), 0.55, 0.70), 0.35), gran, (0.22, 0.22, 0.22))
soil = mix(green, base, mix(0.62, base, (0.050, 0.058, 0.026)))
rough = mix(m_('MULTIPLY', ramp(noise(26, 8), 0.40, 0.66), 0.45), soil, mix(0.5, soil, (0.11, 0.105, 0.085)))
rough = mix(
    m_('MULTIPLY', ramp(noise(110, 6, rough=0.7), 0.46, 0.62), 0.55), rough, mix(0.8, rough, (0.045, 0.045, 0.038))
)
rough = mix(m_('MULTIPLY', ramp(noise(150, 5, rough=0.7), 0.57, 0.66), 0.30), rough, (0.52, 0.50, 0.46))
col = mix(m_('MULTIPLY', steep_, 0.92), rough, gran)
b = n('BsdfDiffuse')
b.inputs['Roughness'].default_value = 0.5
L_(col, b.inputs[0])
bu = n('Bump')
bu.inputs['Strength'].default_value = 0.9
bu.inputs['Distance'].default_value = 0.012
L_(
    m_(
        'ADD',
        m_('MULTIPLY', streak, 1.0),
        m_('ADD', m_('MULTIPLY', fine, 0.35), m_('MULTIPLY', noise(38, 9, (1, 1, 0.5), 0.68), 0.7)),
    ),
    bu.inputs['Height'],
)
L_(bu.outputs[0], b.inputs['Normal'])
o = n('OutputMaterial')
L_(b.outputs[0], o.inputs[0])
land.data.materials.append(ROCK)
FAR = bpy.data.materials.new('far')
t, n, m_, mix, L_ = nodes(FAR)
cd = n('CameraData')
v = m_('POWER', m_('DIVIDE', cd.outputs['View Distance'], 64.0), 0.5)
e = n('Emission')
L_(v, e.inputs[0])
o = n('OutputMaterial')
L_(e.outputs[0], o.inputs[0])
FAR.cycles.emission_sampling = 'NONE'  # else every triangle becomes a lamp, and memory runs out
# ---------- the light
wd = bpy.data.worlds.new('w')
sc.world = wd
wd.use_nodes = True
back = wd.node_tree.nodes['Background']
back.inputs[0].default_value = (1, 1, 1, 1)
l = bpy.data.lights.new('s', 'SUN')
l.angle = 0.02
sun = bpy.data.objects.new('s', l)
sc.collection.objects.link(sun)
AZ, EL = map(float, os.environ.get('SUN', '262 14').split())
R = sc.render
R.resolution_x = W
R.resolution_y = round(W * RATIO)
R.engine = 'CYCLES'
R.film_transparent = True
R.use_persistent_data = True
R.image_settings.file_format = 'PNG'
R.image_settings.color_mode = 'RGBA'
R.image_settings.color_depth = '16'
R.threads_mode = 'AUTO'
cy = sc.cycles
cy.device = 'CPU'
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.02
cy.max_bounces = 3
cy.transparent_max_bounces = 4
sc.view_settings.view_transform = 'Raw'
sc.view_settings.look = 'None'
for k in PASS:
    a, e_ = (math.radians(float(v)) for v in (k[3:].split('_') if k.startswith('sun') and len(k) > 3 else (AZ, EL)))
    sun.rotation_euler = (
        Vector((math.sin(a) * math.cos(e_), math.cos(a) * math.cos(e_), math.sin(e_)))
        .to_track_quat('Z', 'Y')
        .to_euler()
    )
    if k == 'far':
        for o_ in [land, *kinds.objects]:
            o_.data.materials[0] = FAR
    l.energy = math.pi if k.startswith('sun') else 0
    back.inputs[1].default_value = 1.0 if k == 'sky' else 0
    cy.samples = 24 if k == 'far' else SPP
    cy.use_denoising = k != 'far'
    R.use_persistent_data = k != 'far'
    R.filepath = f'{out}_{k}.png'
    bpy.ops.render.render(write_still=True)
    say(k)
