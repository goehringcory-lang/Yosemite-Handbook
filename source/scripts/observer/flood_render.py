"""Yosemite Valley from above Eagle Peak, looking east, with the river at five heights. Rendered in Blender.

    python flood_render.py WORK_FOLDER WIDTH SAMPLES [0 2 10 25 100 where]

The numbers are the floods of flood_prep.py (0 is a summer day). "where" writes, for every point of the picture, the place
on the ground that it shows; flood_pack.py lays the park's lines and areas over the picture with it.
The land, the trees and their materials follow scripts/gov/valley_render.py.
"""

import math
import sys
import time

import bpy
import numpy as np
from mathutils import Vector
from scipy import ndimage as N

work, WIDTH, SAMPLES = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
PASSES = sys.argv[4:] or ["0", "2", "10", "25", "100", "where"]  # "where" changes the materials, so it comes last
CAM = dict(e=270000.0, n=4181000.0, up=2700.0, bearing=100.0, pitch=-25.6, fov=80.0, ratio=0.5625)
started = time.time()


def say(*a):
    print(*a, f"{time.time() - started:.0f} s", flush=True)


near = np.load(f"{work}/near5.npy")  # 5 m, corner 261000 E, 4189000 N
wall = np.load(f"{work}/wall2.npy")  # 2 m, corner 264000 E, 4182400 N
sat = np.load(f"{work}/color10.npy")  # 10 m, corner 256500 E, 4199990 N
canopy = np.load(f"{work}/trees4.npy").astype("f4")  # 4 m, corner as near5
roads = np.load(f"{work}/roads2.npy")  # 2 m, corner 269000 E, 4182000 N
houses = np.load(f"{work}/houses.npy", allow_pickle=True)
water = np.load(f"{work}/water.npz")  # 5 m, corner 269800 E, 4181600 N
f = np.load(f"{work}/dem_park.npz")
far, FX, FY = f["z"].astype("f4"), float(f["x0"]), float(f["y1"])
NX, NY, WX, WY, SX, SY = 261000.0, 4189000.0, 264000.0, 4182400.0, 256500.0, 4199990.0
CE, CN = CAM["e"], CAM["n"]
rng = np.random.default_rng(7)
bearing = math.radians(CAM["bearing"])
ahead = np.array([math.sin(bearing), math.cos(bearing)])


def at(g, e, n, x0, y0, cell, order=1):
    return N.map_coordinates(g, [(y0 - n) / cell - 0.5, (e - x0) / cell - 0.5], order=order, mode="nearest")


def ahead_of_camera(e, n, margin):
    de, dn = e - CE, n - CN
    a = de * ahead[0] + dn * ahead[1]
    b = np.abs(de * ahead[1] - dn * ahead[0])
    return (a > 200) & (b < a * math.tan(math.radians(CAM["fov"] / 2)) * 1.25 + margin)


def sag(e, n):  # the curve of the earth
    return ((e - CE) ** 2 + (n - CN) ** 2) / 2 / 6371000 * 0.87


# ---------- the ground in blocks of 320 m, finer where it is near or steep
gy, gx = np.gradient(near, 5.0)
slope = np.hypot(gx, gy)
flat = np.clip((1.1 - N.maximum_filter(slope, 3)) / 0.5, 0, 1)
V, Q, M, count, start = [], [], [], {}, 0


def add(e, n, z, cell, name):
    """one block with its own normals, and a skirt that hides the seams"""
    global start
    a, b = np.gradient(z, cell)
    nn = np.stack([-b, a, np.ones_like(z)], -1)
    nn = (nn / np.linalg.norm(nn, axis=-1, keepdims=True))[1:-1, 1:-1]
    z, e, n = z[1:-1, 1:-1], e[1:-1], n[1:-1]
    h, w = z.shape

    def pad(q):
        return np.pad(q, 1, mode="edge")

    ee, nor = np.meshgrid(e, n)
    zz = pad(z - sag(ee, nor))
    zz[[0, -1]] -= cell * 5
    zz[1:-1, [0, -1]] -= cell * 5
    V.append((np.stack([pad(ee) - CE, pad(nor) - CN, zz], -1) / 1000).reshape(-1, 3).astype("f4"))
    M.append(np.pad(nn, ((1, 1), (1, 1), (0, 0)), mode="edge").reshape(-1, 3).astype("f4"))
    v = np.arange((h + 2) * (w + 2)).reshape(h + 2, w + 2) + start
    Q.append(np.stack([v[1:, :-1], v[1:, 1:], v[:-1, 1:], v[:-1, :-1]], -1).reshape(-1, 4).astype("i4"))
    start += (h + 2) * (w + 2)
    count[name] = count.get(name, 0) + 1


B = 64
for j in range(0, near.shape[0] - B - 9, B):
    for i in range(0, near.shape[1] - B - 9, B):
        e0, n0 = NX + (i + B / 2) * 5, NY - (j + B / 2) * 5
        d = math.hypot(e0 - CE, n0 - CN) / 1000
        inside = bool(ahead_of_camera(e0, n0, 700)) or d < 1.2
        s = (1 if d < 9 else 2 if d < 16 else 4) if inside else 8
        jw, iw = (WY - (NY - j * 5)) / 2, (NX + i * 5 - WX) / 2
        steep = np.percentile(slope[j : j + B, i : i + B], 97) > 1.3
        if (
            inside
            and steep
            and d < 8.5
            and jw >= 3
            and iw >= 3
            and jw + 168 < wall.shape[0]
            and iw + 168 < wall.shape[1]
        ):
            jj, ii = np.arange(-1, 162) + jw + 0.75, np.arange(-1, 162) + iw + 0.75
            z2 = N.map_coordinates(
                wall[int(jw) - 2 : int(jw) + 166, int(iw) - 2 : int(iw) + 166],
                np.meshgrid(jj - int(jw) + 2, ii - int(iw) + 2, indexing="ij"),
                order=1,
                mode="nearest",
            )
            gj, gi = np.meshgrid(
                ((jj + 0.5) * 2 + (NY - WY)) / 5 - 0.5, ((ii + 0.5) * 2 + (WX - NX)) / 5 - 0.5, indexing="ij"
            )
            k = N.map_coordinates(flat, [gj, gi], order=1, mode="nearest")
            z5 = N.map_coordinates(near, [gj, gi], order=1, mode="nearest")
            add(WX + (ii + 0.5) * 2, WY - (jj + 0.5) * 2, (z2 * (1 - k) + z5 * k).astype("f4"), 2.0, "2 m")
            continue
        jj = (j + np.arange(-s, B + 2 * s, s) + s // 2).clip(0, near.shape[0] - 1)
        ii = (i + np.arange(-s, B + 2 * s, s) + s // 2).clip(0, near.shape[1] - 1)
        add(NX + (ii + 0.5) * 5, NY - (jj + 0.5) * 5, near[np.ix_(jj, ii)], 5.0 * s, f"{5 * s} m")
for j in range(0, far.shape[0] - B - 9, B):
    for i in range(0, far.shape[1] - B - 9, B):
        e0, n0 = FX + (i + B / 2) * 30, FY - (j + B / 2) * 30
        if not ahead_of_camera(e0, n0, 2500) or (NX + 1000 < e0 < NX + 22500 and NY - 16000 < n0 < NY - 1000):
            continue
        jj, ii = (j + np.arange(-1, B + 2)).clip(0, far.shape[0] - 1), (i + np.arange(-1, B + 2)).clip(
            0, far.shape[1] - 1
        )
        ee, nn_ = FX + (ii + 0.5) * 30, FY - (jj + 0.5) * 30
        z = far[np.ix_(jj, ii)].copy()
        a, b = np.meshgrid(ee, nn_)
        z[(a > NX + 60) & (a < NX + 23440) & (b < NY - 60) & (b > NY - 16940)] -= 60
        add(ee, nn_, z, 30.0, "far")
V, Q, M = np.concatenate(V), np.concatenate(Q), np.concatenate(M)
say("ground", count, len(V), "points")

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mesh(name, verts, quads, normals=None):
    m = bpy.data.meshes.new(name)
    m.vertices.add(len(verts))
    m.vertices.foreach_set("co", np.asarray(verts, "f4").ravel())
    m.loops.add(quads.size)
    m.loops.foreach_set("vertex_index", quads.ravel())
    m.polygons.add(len(quads))
    m.polygons.foreach_set("loop_start", np.arange(0, quads.size, quads.shape[1], dtype="i4"))
    m.polygons.foreach_set("use_smooth", np.full(len(quads), normals is not None))
    m.update(calc_edges=True)
    if normals is not None:
        m.normals_split_custom_set_from_vertices(normals)
    o = bpy.data.objects.new(name, m)
    scene.collection.objects.link(o)
    return o


land = mesh("ground", V, Q, M)
del V, Q, M

# ---------- the camera
cam = bpy.data.cameras.new("c")
eye = bpy.data.objects.new("c", cam)
scene.collection.objects.link(eye)
scene.camera = eye
cam.sensor_width = 36
cam.lens = 18 / math.tan(math.radians(CAM["fov"] / 2))
cam.clip_start, cam.clip_end = 0.02, 200
p = math.radians(CAM["pitch"])
eye.location = (0, 0, CAM["up"] / 1000)
eye.rotation_euler = (
    Vector((ahead[0] * math.cos(p), ahead[1] * math.cos(p), math.sin(p))).to_track_quat("-Z", "Y").to_euler()
)


# ---------- materials
class Nodes:
    """a short way to write a material"""

    def __init__(self, name):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.t = self.m.node_tree
        self.t.nodes.clear()

    def new(self, kind, **a):
        o = self.t.nodes.new("ShaderNode" + kind)
        for k, v in a.items():
            setattr(o, k, v)
        return o

    def put(self, v, socket):
        if hasattr(v, "is_output"):
            self.t.links.new(v, socket)
        elif isinstance(v, tuple):
            socket.default_value = (*v, 1) if len(socket.default_value) == 4 else v
        else:
            socket.default_value = v

    def math(self, op, a, b=0.0, c=0.0):
        o = self.new("Math", operation=op)
        for s, v in enumerate((a, b, c)):
            self.put(v, o.inputs[s])
        return o.outputs[0]

    def mix(self, k, a, b):
        o = self.new("Mix", data_type="RGBA", clamp_factor=True)
        for s, v in ((0, k), (6, a), (7, b)):
            self.put(v, o.inputs[s])
        return o.outputs[2]

    def step(self, v, a, b):
        o = self.new("MapRange", clamp=True, interpolation_type="SMOOTHSTEP")
        for s, q in ((0, v), (1, a), (2, b)):
            self.put(q, o.inputs[s])
        return o.outputs[0]

    def noise(self, place, scale, detail=6, stretch=(1, 1, 1), rough=0.6):
        o, mp = self.new("TexNoise"), self.new("Mapping")
        for k, v in (("Scale", scale), ("Detail", detail), ("Roughness", rough)):
            o.inputs[k].default_value = v
        self.put(place, mp.inputs[0])
        mp.inputs["Scale"].default_value = stretch
        self.put(mp.outputs[0], o.inputs[0])
        return o.outputs[0]

    def end(self, shader):
        self.put(shader, self.new("OutputMaterial").inputs[0])
        return self.m


def picture(name, a):
    h, w = a.shape[:2]
    im = bpy.data.images.new(name, w, h, float_buffer=False, is_data=True)
    b = np.ones((h, w, 4), "f4")
    b[..., :3] = a if a.ndim == 3 else a[..., None]
    im.pixels.foreach_set(b[::-1].ravel())
    im.update()
    return im


leaf = Nodes("leaf")
tint = leaf.new("Attribute", attribute_name="tint", attribute_type="INSTANCER")
shade = leaf.new("Attribute", attribute_name="sh", attribute_type="GEOMETRY")
both = leaf.new("VectorMath", operation="MULTIPLY")
leaf.put(tint.outputs["Color"], both.inputs[0])
leaf.put(shade.outputs["Color"], both.inputs[1])
solid, through, blend = leaf.new("BsdfDiffuse"), leaf.new("BsdfTranslucent"), leaf.new("MixShader")
leaf.put(both.outputs[0], solid.inputs[0])
leaf.put(both.outputs[0], through.inputs[0])
blend.inputs[0].default_value = 0.18
leaf.put(solid.outputs[0], blend.inputs[1])
leaf.put(through.outputs[0], blend.inputs[2])
LEAF = leaf.end(blend.outputs[0])

rock = Nodes("rock")
geo, xyz, nz = rock.new("NewGeometry"), rock.new("SeparateXYZ"), rock.new("SeparateXYZ")
P = geo.outputs["Position"]
rock.put(P, xyz.inputs[0])
rock.put(geo.outputs["Normal"], nz.inputs[0])


def over(im, x0, y0, width, height, smooth="Cubic", ext="EXTEND"):
    """a picture laid flat on the land. x0, y0: its northwest corner"""
    c, o = rock.new("CombineXYZ"), rock.new("TexImage", image=im, extension=ext, interpolation=smooth)
    rock.put(rock.math("MULTIPLY_ADD", xyz.outputs[0], 1000 / width, (CE - x0) / width), c.inputs[0])
    rock.put(rock.math("MULTIPLY_ADD", xyz.outputs[1], 1000 / height, (CN - (y0 - height)) / height), c.inputs[1])
    rock.put(c.outputs[0], o.inputs[0])
    return o.outputs[0]


rgb = (sat[..., :3] / 1e4 * 2.0).clip(0, 1)
red, infra = sat[..., 0].astype("f4"), sat[..., 3].astype("f4")
ndvi = ((infra - red) / (infra + red + 1)).clip(0, 1)
root = over(picture("sat", np.sqrt(rgb)), SX, SY, 52500, 34990)
square = rock.new("VectorMath", operation="MULTIPLY")
rock.put(root, square.inputs[0])
rock.put(root, square.inputs[1])
base = square.outputs[0]
green = rock.step(over(picture("nd", ndvi), SX, SY, 52500, 34990), 0.30, 0.55)
steep = rock.math("SUBTRACT", 1.0, rock.step(nz.outputs[2], 0.40, 0.72))
streak = rock.noise(P, 16, 7, (1, 1, 0.075), 0.66)
fine = rock.noise(P, 70, 5, (1, 1, 0.16), 0.62)
blot = rock.noise(P, 4.5, 7, (1, 1, 0.5))
granite = rock.mix(rock.step(streak, 0.33, 0.62), (0.25, 0.235, 0.22), (0.60, 0.565, 0.51))
granite = rock.mix(rock.math("MULTIPLY", rock.step(fine, 0.56, 0.42), 0.55), granite, (0.20, 0.19, 0.185))
granite = rock.mix(rock.math("MULTIPLY", rock.step(blot, 0.50, 0.68), 0.42), granite, (0.52, 0.41, 0.29))
soil = rock.mix(green, base, rock.mix(0.55, base, (0.055, 0.066, 0.028)))
soil = rock.mix(
    rock.math("MULTIPLY", rock.step(rock.noise(P, 26, 8), 0.40, 0.66), 0.32),
    soil,
    rock.mix(0.5, soil, (0.12, 0.115, 0.085)),
)
ground = rock.mix(rock.math("MULTIPLY", steep, 0.92), soil, granite)
asphalt = over(picture("roads", roads.astype("f4")), 269000, 4182000, 7500, 3800, "Linear", "CLIP")
ground = rock.mix(rock.math("MULTIPLY", asphalt, 0.85), ground, (0.20, 0.20, 0.205))
matte, bump = rock.new("BsdfDiffuse"), rock.new("Bump")
matte.inputs["Roughness"].default_value = 0.5
rock.put(ground, matte.inputs[0])
bump.inputs["Strength"].default_value = 0.9
bump.inputs["Distance"].default_value = 0.010
rock.put(
    rock.math("MULTIPLY", rock.math("ADD", streak, rock.math("MULTIPLY", fine, 0.35)), steep), bump.inputs["Height"]
)
rock.put(bump.outputs[0], matte.inputs["Normal"])
land.data.materials.append(rock.end(matte.outputs[0]))


def paint(name, color):
    q = Nodes(name)
    d = q.new("BsdfDiffuse")
    d.inputs[0].default_value = (*color, 1)
    return q.end(d.outputs[0])


def wet_look(name, color, rough):
    q = Nodes(name)
    g = q.new("NewGeometry").outputs["Position"]
    b, bu = q.new("BsdfPrincipled"), q.new("Bump")
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["IOR"].default_value = 1.33
    bu.inputs["Strength"].default_value = 0.5
    bu.inputs["Distance"].default_value = 0.003
    q.put(q.noise(g, 130, 4), bu.inputs["Height"])
    q.put(bu.outputs[0], b.inputs["Normal"])
    return q.end(b.outputs[0])


# ---------- the houses: walls and flat roofs
roof, side = {}, paint("wall", (0.30, 0.25, 0.19))
hv, hq, tops, n0 = [], [], [], 0
bodies = {True: [], False: []}
for xy, high, tent in houses:
    floor = float(at(near, xy[:, 0], xy[:, 1], NX, NY, 5.0).min())
    bodies[bool(tent)].append((xy, floor - 1, floor + high))
for tent, color in ((False, (0.42, 0.33, 0.26)), (True, (0.80, 0.78, 0.72))):
    vs, fs, mat = [], [], []
    for xy, a, b in bodies[tent]:
        n, k = len(xy), len(vs)
        vs += [((x - CE) / 1000, (y - CN) / 1000, z / 1000) for z in (a, b) for x, y in xy]
        fs += [(k + i, k + (i + 1) % n, k + n + (i + 1) % n, k + n + i) for i in range(n)] + [
            tuple(range(k + n, k + 2 * n))
        ]
        mat += [0] * n + [1]
    m = bpy.data.meshes.new("houses")
    m.from_pydata(vs, [], fs)
    m.materials.append(side)
    m.materials.append(paint("roof", color))
    m.polygons.foreach_set("material_index", mat)
    scene.collection.objects.link(bpy.data.objects.new("houses", m))
say(len(houses), "houses")

# ---------- the water, one sheet for each flood
sheets = {}
for name in ("0", "2", "10", "25", "100"):
    top, wet = water[f"{name}_top"], N.binary_dilation(water[f"{name}_wet"], iterations=1)
    h, w = top.shape
    v = np.full((h, w), -1)
    v[wet] = np.arange(wet.sum())
    jj, ii = np.nonzero(wet)
    e, n = 269800 + (ii + 0.5) * 5, 4181600 - (jj + 0.5) * 5
    a, b, c, d = v[1:, :-1], v[1:, 1:], v[:-1, 1:], v[:-1, :-1]
    ok = (a >= 0) & (b >= 0) & (c >= 0) & (d >= 0)
    o = mesh(
        "water" + name,
        np.stack([(e - CE) / 1000, (n - CN) / 1000, top[wet] / 1000 - sag(e, n) / 1000], -1),
        np.stack([a[ok], b[ok], c[ok], d[ok]], -1),
        np.tile(np.array([0, 0, 1], "f4"), (wet.sum(), 1)),
    )
    o.data.materials.append(wet_look("w" + name, (0.022, 0.060, 0.058) if name == "0" else (0.070, 0.112, 0.108), 0.08))
    sheets[name] = o


# ---------- the trees: one at every top of the canopy map that the camera can see
def tree(name, seed, slim):
    """a conifer 1 unit high: rings of drooping branches with ragged edges"""
    q = np.random.default_rng(seed)
    vs, fs, sh, rings = [], [], [], 11
    for ring in range(rings):
        t = ring / rings
        y0 = 0.10 + 0.86 * t
        R = slim * (1 - t) ** 0.82 * q.uniform(0.82, 1.15) + 0.006
        n, ph, c, lift = 9, q.uniform(0, 6.28), len(vs), 0.115 * (1 - 0.45 * t)
        vs.append((0, 0, min(1.0, y0 + lift)))
        sh.append(0.55 + 0.5 * t)
        for s in range(2 * n):
            tip = s % 2 == 0
            r = R * (q.uniform(0.85, 1.2) if tip else q.uniform(0.42, 0.62))
            a = ph + s * math.pi / n + q.uniform(-0.1, 0.1)
            vs.append((r * math.cos(a), r * math.sin(a), y0 - (0.030 * (1 - t) if tip else -0.012)))
            sh.append((0.95 if tip else 0.42) + 0.25 * t)
        fs += [(c, c + 1 + s, c + 1 + (s + 1) % (2 * n)) for s in range(2 * n)]
    m = bpy.data.meshes.new(name)
    m.from_pydata(vs, [], fs)
    m.color_attributes.new(name="sh", type="FLOAT_COLOR", domain="POINT").data.foreach_set(
        "color", np.repeat(np.array(sh, "f4"), 4)
    )
    m.materials.append(LEAF)
    return bpy.data.objects.new(name, m)


top = (canopy == N.maximum_filter(canopy, 3)) & (canopy >= 5)
jj, ii = np.nonzero(top)
e = NX + (ii + rng.uniform(-0.4, 0.4, len(ii)) + 0.5) * 4
n = NY - (jj + rng.uniform(-0.4, 0.4, len(jj)) + 0.5) * 4
h = canopy[jj, ii]
d = np.hypot(e - CE, n - CN)
keep = ahead_of_camera(e, n, 100) & (d < 13000) & (rng.random(len(d)) < np.minimum(1, (5500 / d) ** 1.6))
e, n, h, d = e[keep], n[keep], h[keep], d[keep]
z = at(near, e, n, NX, NY, 5.0)
# no tree stands on a road or a house
rj, ri = ((4182000 - n) / 2).astype(int), ((e - 269000) / 2).astype(int)
on_map = (rj >= 0) & (rj < roads.shape[0]) & (ri >= 0) & (ri < roads.shape[1])
paved = np.zeros(len(e), bool)
paved[on_map] = roads[rj[on_map], ri[on_map]] > 0
keep = (at(slope, e, n, NX, NY, 5.0) < 1.9) & ~paved
# what a ridge hides from the camera is left out
az = np.linspace(-0.9, 0.9, 3000)
r = np.exp(np.linspace(math.log(150), math.log(14000), 3000))
horizon = np.empty((3000, 3000), "f4")
for i, a in enumerate(az):
    horizon[i] = np.maximum.accumulate(
        (at(near, CE + r * math.sin(bearing + a), CN + r * math.cos(bearing + a), NX, NY, 5.0) - CAM["up"]) / r
    )
turn = np.arctan2(e - CE, n - CN) - bearing
ia = ((turn + 0.9) / 1.8 * 3000).astype(int).clip(0, 2999)
ir = ((np.log(d) - math.log(150)) / (math.log(14000) - math.log(150)) * 3000).astype(int).clip(3, 2999) - 3
tall = (h * 1.12 + 4 + rng.normal(0, 2.0, len(h))).clip(5, 66)
keep &= (z + tall - CAM["up"]) / d > horizon[ia, ir] - 0.0008
e, n, h, d, z, tall = (q[keep] for q in (e, n, h, d, z, tall))
say(len(e), "trees")
kinds = bpy.data.collections.new("kinds")
for i, slim in enumerate((0.13, 0.15, 0.17, 0.145, 0.19, 0.12)):
    kinds.objects.link(tree(f"k{i}", 20 + i, slim))
spots = bpy.data.meshes.new("spots")
spots.vertices.add(len(e))
spots.vertices.foreach_set(
    "co", np.stack([(e - CE) / 1000, (n - CN) / 1000, (z - sag(e, n)) / 1000], -1).astype("f4").ravel()
)
wide = tall * rng.uniform(0.85, 1.25, len(tall)) * np.maximum(1, 22 / tall) ** 0.4


def attribute(name, kind, a):
    field = {"INT": "value", "FLOAT_VECTOR": "vector", "FLOAT_COLOR": "color"}[kind]
    spots.attributes.new(name, kind, "POINT").data.foreach_set(field, a.ravel())


attribute("size", "FLOAT_VECTOR", (np.stack([wide, wide, tall], -1) / 1000).astype("f4"))
attribute(
    "turn",
    "FLOAT_VECTOR",
    np.stack([rng.normal(0, 0.03, len(e)), rng.normal(0, 0.03, len(e)), rng.uniform(0, 6.28, len(e))], -1).astype("f4"),
)
attribute("kind", "INT", rng.integers(0, 6, len(e)).astype("i4"))
seen = np.stack([at(sat[..., c].astype("f4"), e, n, SX, SY, 10.0) for c in range(3)], -1) / 1e4
u = rng.random(len(e))[:, None]
leafy = np.array([0.030, 0.050, 0.020]) * (1 - u) + np.array([0.062, 0.082, 0.034]) * u
color = (leafy * 0.7 + seen.clip(0, 0.16) * 0.42) * rng.uniform(0.8, 1.2, (len(e), 1))
attribute("tint", "FLOAT_COLOR", np.concatenate([color, np.ones((len(e), 1))], -1).astype("f4"))
forest = bpy.data.objects.new("spots", spots)
scene.collection.objects.link(forest)
G = bpy.data.node_groups.new("forest", "GeometryNodeTree")
for way in ("INPUT", "OUTPUT"):
    G.interface.new_socket("Geometry", in_out=way, socket_type="NodeSocketGeometry")
g_in, g_out = G.nodes.new("NodeGroupInput"), G.nodes.new("NodeGroupOutput")
put, pick = G.nodes.new("GeometryNodeInstanceOnPoints"), G.nodes.new("GeometryNodeCollectionInfo")
pick.inputs["Collection"].default_value = kinds
pick.inputs["Separate Children"].default_value = True
pick.inputs["Reset Children"].default_value = True


def named(name, kind):
    q = G.nodes.new("GeometryNodeInputNamedAttribute")
    q.data_type = kind
    q.inputs["Name"].default_value = name
    return next(s for s in q.outputs if s.enabled and s.name == "Attribute")


G.links.new(g_in.outputs[0], put.inputs["Points"])
G.links.new(pick.outputs[0], put.inputs["Instance"])
put.inputs["Pick Instance"].default_value = True
G.links.new(named("kind", "INT"), put.inputs["Instance Index"])
G.links.new(named("size", "FLOAT_VECTOR"), put.inputs["Scale"])
G.links.new(named("turn", "FLOAT_VECTOR"), put.inputs["Rotation"])
G.links.new(put.outputs[0], g_out.inputs[0])
forest.modifiers.new("forest", "NODES").node_group = G

# ---------- the light: a clear afternoon, sun in the southwest
world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
sky = world.node_tree.nodes["Background"]
sky.inputs[0].default_value = (0.50, 0.68, 1.0, 1)
sky.inputs[1].default_value = 0.42
lamp = bpy.data.lights.new("s", "SUN")
lamp.angle, lamp.energy, lamp.color = 0.012, 2.9, (1.0, 0.90, 0.76)
sun = bpy.data.objects.new("s", lamp)
scene.collection.objects.link(sun)
a, b = math.radians(238), math.radians(38)
sun.rotation_euler = (
    Vector((math.sin(a) * math.cos(b), math.cos(a) * math.cos(b), math.sin(b))).to_track_quat("Z", "Y").to_euler()
)
R = scene.render
R.resolution_x, R.resolution_y = WIDTH, round(WIDTH * CAM["ratio"])
R.engine, R.film_transparent, R.use_persistent_data = "CYCLES", True, True
R.image_settings.file_format = "OPEN_EXR"
R.image_settings.color_mode = "RGBA"
R.image_settings.color_depth = "16"
cy = scene.cycles
cy.device, cy.samples, cy.use_adaptive_sampling, cy.adaptive_threshold = "CPU", SAMPLES, True, 0.03
cy.use_denoising, cy.max_bounces, cy.transparent_max_bounces, cy.seed = True, 3, 4, 3
scene.view_settings.view_transform = "Raw"
for name in PASSES:
    for k, o in sheets.items():
        o.hide_render = k != name
    R.filepath = f"{work}/flood_{name}.exr"
    if name == "where":
        place = Nodes("place")
        light = place.new("Emission")
        place.put(place.new("NewGeometry").outputs["Position"], light.inputs[0])
        q = place.end(light.outputs[0])
        q.cycles.emission_sampling = "NONE"  # else every triangle becomes a lamp, and memory runs out
        land.data.materials[0] = q
        forest.hide_render = True
        for o in scene.objects:
            if o.name.startswith("houses"):
                o.hide_render = True
        R.image_settings.color_depth = "32"
        cy.samples, cy.use_denoising, cy.use_adaptive_sampling, R.filter_size = 1, False, False, 0.01
    bpy.ops.render.render(write_still=True)
    say(name)
