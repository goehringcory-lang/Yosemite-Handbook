"""What every picture of the weed seeds shares: materials, meshes, hairs, and the settings of the renderer."""

import bpy
import numpy as np


def reset(width, height, samples, seed=1):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    c = s.cycles
    c.device, c.samples, c.seed = "CPU", samples, seed
    c.use_adaptive_sampling, c.adaptive_threshold = True, 0.02
    c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
    c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transparent_max_bounces, c.transmission_bounces = (
        6,
        3,
        3,
        8,
        4,
    )
    c.caustics_reflective = c.caustics_refractive = False
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = width, height, 100
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Medium High Contrast"
    s.render.image_settings.file_format = "PNG"
    s.cycles_curves.shape = "THICK"
    s.cycles_curves.subdivisions = 2
    return s


def material(
    name, color, rough=0.6, dark=None, scale=30.0, sheen=0.0, thin=0.0, spec=0.35, bump=0.0, stretch=(1, 1, 1)
):
    """color, and dark: a second color that noise mixes in. thin: how much light comes through."""
    m = bpy.data.materials.new(name)
    if hasattr(m, "use_nodes"):
        m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == "BSDF_PRINCIPLED")
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    b.inputs["Base Color"].default_value = (*color, 1)
    if sheen:
        b.inputs["Sheen Weight"].default_value = sheen
        b.inputs["Sheen Roughness"].default_value = 0.4
    if dark is not None or bump:
        at = n.new("ShaderNodeTexCoord")
        size = n.new("ShaderNodeMapping")
        size.inputs["Scale"].default_value = [scale * k for k in stretch]
        noise = n.new("ShaderNodeTexNoise")
        noise.inputs["Detail"].default_value = 5
        noise.inputs["Scale"].default_value = 1
        l.new(at.outputs["Object"], size.inputs[0])
        l.new(size.outputs[0], noise.inputs["Vector"])
        if dark is not None:
            ramp = n.new("ShaderNodeValToRGB")
            ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.38, 0.62
            ramp.color_ramp.elements[0].color = (*dark, 1)
            ramp.color_ramp.elements[1].color = (*color, 1)
            l.new(noise.outputs[0], ramp.inputs[0])
            l.new(ramp.outputs[0], b.inputs["Base Color"])
        if bump:
            k = n.new("ShaderNodeBump")
            k.inputs["Strength"].default_value = bump
            k.inputs["Distance"].default_value = 0.01
            l.new(noise.outputs[0], k.inputs["Height"])
            l.new(k.outputs[0], b.inputs["Normal"])
    if thin:
        out = next(x for x in n if x.type == "OUTPUT_MATERIAL")
        glow = n.new("ShaderNodeBsdfTranslucent")
        glow.inputs[0].default_value = (*color, 1)
        mix = n.new("ShaderNodeMixShader")
        mix.inputs[0].default_value = thin
        l.new(b.outputs[0], mix.inputs[1])
        l.new(glow.outputs[0], mix.inputs[2])
        l.new(mix.outputs[0], out.inputs[0])
    return m


def seed_materials():
    return {
        "husk": material("husk", (0.66, 0.47, 0.25), 0.45, (0.36, 0.17, 0.14), 6, thin=0.25, stretch=(3, 0.8, 3)),
        "pale": material("pale", (0.80, 0.70, 0.50), 0.5, thin=0.3),
        "awn": material("awn", (0.72, 0.52, 0.28), 0.4, (0.45, 0.24, 0.16), 2, thin=0.2),
        "down": material("down", (0.92, 0.86, 0.72), 0.5, thin=0.5),
        "silk": material("silk", (0.96, 0.94, 0.90), 0.35, thin=0.55),
        "thistle": material("thistle", (0.62, 0.46, 0.27), 0.28, (0.20, 0.12, 0.07), 9, spec=0.6, stretch=(6, 0.5, 6)),
        "salsify": material("salsify", (0.62, 0.48, 0.30), 0.55, (0.36, 0.25, 0.14), 12, bump=0.7),
        "star": material("star", (0.72, 0.62, 0.45), 0.25, (0.22, 0.14, 0.08), 16, spec=0.6),
        "stardark": material("stardark", (0.10, 0.06, 0.04), 0.4, (0.30, 0.22, 0.14), 18),
        "bur": material("bur", (0.42, 0.29, 0.15), 0.6, (0.24, 0.13, 0.08), 14, bump=0.6),
        "prickle": material("prickle", (0.72, 0.52, 0.32), 0.4, thin=0.25),
        "filaree": material("filaree", (0.46, 0.27, 0.13), 0.5, (0.27, 0.14, 0.07), 14, bump=0.5),
        "tail": material("tail", (0.56, 0.32, 0.15), 0.4, (0.34, 0.17, 0.08), 5),
        "brown": material("brown", (0.78, 0.60, 0.40), 0.4, thin=0.3),
        "barley": material("barley", (0.80, 0.63, 0.34), 0.45, (0.58, 0.41, 0.19), 5, thin=0.2, stretch=(3, 0.7, 3)),
        "clover": material("clover", (0.50, 0.36, 0.18), 0.5, (0.30, 0.19, 0.09), 12, bump=0.6),
        "spine": material("spine", (0.60, 0.43, 0.22), 0.4, thin=0.15),
        "mullein": material("mullein", (0.26, 0.15, 0.08), 0.6, (0.12, 0.07, 0.04), 60),
    }


def mesh(name, points, faces, mat, smooth=True):
    m = bpy.data.meshes.new(name)
    points, faces = np.asarray(points, np.float32), np.asarray(faces, np.int32)
    three = faces[:, 2] == faces[:, 3]
    loops = np.concatenate([faces[~three].ravel(), faces[three][:, :3].ravel()])
    sizes = np.r_[np.full((~three).sum(), 4), np.full(three.sum(), 3)]
    m.vertices.add(len(points))
    m.vertices.foreach_set("co", points.ravel())
    m.loops.add(len(loops))
    m.loops.foreach_set("vertex_index", loops)
    m.polygons.add(len(sizes))
    m.polygons.foreach_set("loop_start", np.r_[0, np.cumsum(sizes)[:-1]].astype(np.int32))
    m.update(calc_edges=True)
    m.validate()
    if smooth:
        m.polygons.foreach_set("use_smooth", np.ones(len(sizes), bool))
    m.materials.append(mat)
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    return o


def hairs(name, lines, root, tip, mat):
    """Lines as fine round fibers, thick at the root and thin at the tip."""
    h = bpy.data.hair_curves.new(name)
    sizes = [len(q) for q in lines]
    h.add_curves(sizes)
    p = np.concatenate(lines).astype(np.float32)
    h.attributes["position"].data.foreach_set("vector", p.ravel())
    t = np.concatenate([np.linspace(0, 1, n) for n in sizes])
    radius = h.attributes.get("radius") or h.attributes.new("radius", "FLOAT", "POINT")
    radius.data.foreach_set("value", (root + (tip - root) * t).astype(np.float32))
    h.materials.append(mat)
    o = bpy.data.objects.new(name, h)
    bpy.context.scene.collection.objects.link(o)
    return o


def turned(points, basis, at):
    """Points of a seed (x across, y along, z up) in the directions of basis, moved to a place."""
    return np.asarray(points) @ np.asarray(basis) + at


def put(seeds, mats):
    """All seeds at once: parts of one material become one object. seeds: list of (parts, basis, at, size)"""
    solid, fine = {}, {}
    for parts, basis, at, size in seeds:
        for mat, kind, *rest in parts:
            if kind == "mesh":
                p, f = rest
                solid.setdefault(mat, []).append((turned(p * size, basis, at), f))
            else:
                lines, root, tip = rest
                fine.setdefault((mat, root * size, tip * size), []).extend(turned(q * size, basis, at) for q in lines)
    from shapes import join

    for mat, parts in solid.items():
        mesh(mat, *join(parts), mats[mat])
    for (mat, root, tip), lines in fine.items():
        hairs(f"{mat} {root}", lines, root, tip, mats[mat])


def lamp(kind, at, to, power, color, size=1.0, angle=0.0):
    l = bpy.data.lights.new("lamp", kind)
    l.energy, l.color = power, color
    if kind == "AREA":
        l.shape, l.size = "DISK", size
    if kind == "SUN":
        l.angle = angle
    o = bpy.data.objects.new("lamp", l)
    aim(o, at, to)
    bpy.context.scene.collection.objects.link(o)
    return o


def aim(o, at, to):
    from mathutils import Vector

    o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat("-Z", "Y").to_euler()


def look(at, to, lens, focus=None, stop=8.0, shift=(0, 0)):
    c = bpy.data.cameras.new("camera")
    c.lens, c.sensor_width = lens, 36
    c.shift_x, c.shift_y = shift
    c.clip_start, c.clip_end = 0.1, 2000
    if focus is not None:
        c.dof.use_dof = True
        c.dof.focus_distance = focus
        c.dof.aperture_fstop = stop
    o = bpy.data.objects.new("camera", c)
    aim(o, at, to)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    return o
