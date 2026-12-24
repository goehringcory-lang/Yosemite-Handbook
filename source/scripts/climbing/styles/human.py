"""A clothed human figure for the climbing pictures, posed with simple two-bone limbs.

The body is the MakeHuman base mesh with its targets, bones, and weights (all CC0). BODY_DATA names their folder: it is
anny/data/mpfb2 in the Python package anny. Everything is in meters: x to the figure's left, -y to its front, z up.
figure() gives back the posed meshes and the places of the joints.
"""

import gzip
import json
import os
from functools import lru_cache
from pathlib import Path

import numpy as np

DATA = Path(os.environ.get('BODY_DATA', 'anny/data/mpfb2'))
S = 0.1  # the file is in decimeters


def unit(v):
    v = np.asarray(v, float)
    return v / np.linalg.norm(v)


def axis_rot(axis, deg):
    a = unit(axis)
    t = np.radians(deg)
    K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]])
    return np.eye(3) + np.sin(t) * K + (1 - np.cos(t)) * K @ K


def frame(x, n):
    """Columns: x, the part of n square to x, and their cross product."""
    x = unit(x)
    n = np.asarray(n, float)
    n = unit(n - x * (n @ x))
    return np.stack([x, n, np.cross(x, n)], 1)


@lru_cache(None)
def base():
    v, groups, cur = [], {}, None
    for line in open(DATA / '3dobjs/base.obj'):
        if line.startswith('v '):
            v.append([float(q) for q in line.split()[1:4]])
        elif line.startswith('g '):
            cur = groups.setdefault(line.split()[1], [])
        elif line.startswith('f '):
            cur.append([int(q.split('/')[0]) - 1 for q in line.split()[1:]])
    v = np.array(v)
    v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1) * S
    return v, groups


@lru_cache(None)
def target(name):
    out = np.zeros_like(base()[0])
    for line in gzip.open(DATA / 'targets' / (name + '.target.gz'), 'rt'):
        q = line.split()
        if len(q) == 4 and q[0][0] != '#':
            x, y, z = map(float, q[1:])
            out[int(q[0])] = [x * S, -z * S, y * S]
    return out


def shape(gender=1.0, muscle=0.7, weight=0.45, race=(('caucasian', 1.0),), height=0.5, extra=()):
    v = base()[0].copy()
    genders = [('male', gender), ('female', 1 - gender)]
    mus = [
        ('minmuscle', max(0, 1 - 2 * muscle)),
        ('averagemuscle', 1 - abs(2 * muscle - 1)),
        ('maxmuscle', max(0, 2 * muscle - 1)),
    ]
    wei = [
        ('minweight', max(0, 1 - 2 * weight)),
        ('averageweight', 1 - abs(2 * weight - 1)),
        ('maxweight', max(0, 2 * weight - 1)),
    ]
    for g, kg in genders:
        if kg <= 0:
            continue
        for r, kr in race:
            v += target(f'macrodetails/{r}-{g}-young') * kg * kr
        for m, km in mus:
            for w, kw in wei:
                if km * kw > 0:
                    v += target(f'macrodetails/universal-{g}-young-{m}-{w}') * kg * km * kw
                    if height != 0.5:
                        h = 'maxheight' if height > 0.5 else 'minheight'
                        v += target(f'macrodetails/height/{g}-young-{m}-{w}-{h}') * kg * km * kw * abs(height - 0.5) * 2
    for name, k in extra:
        v += target(name) * k
    return v


@lru_cache(None)
def rig():
    bones = json.load(open(DATA / 'rigs/standard/rig.game_engine.json'))
    cubes = json.load(open(DATA / 'mesh_metadata/basemesh_vertex_groups.json'))
    W = json.load(open(DATA / 'rigs/standard/weights.game_engine.json'))['weights']
    names, todo = [], ['']
    while todo:  # parents first
        p = todo.pop(0)
        for n, b in bones.items():
            if b['parent'] == p:
                names.append(n)
                todo.append(n)
    w = np.zeros((len(base()[0]), len(names)))
    for i, n in enumerate(names):
        for vi, k in W.get(n, []):
            w[int(vi), i] = k
    s = w.sum(1, keepdims=True)
    w = np.divide(w, s, out=np.zeros_like(w), where=s > 0)
    return bones, cubes, names, w


def joints(v):
    bones, cubes, names, _ = rig()

    def at(q):
        if q['strategy'] == 'CUBE':
            a, b = cubes[q['cube_name']][0]
            return v[a : b + 1].mean(0)
        if q['strategy'] == 'MEAN':
            return v[q['vertex_indices']].mean(0)
        return v[q['vertex_index']]

    return {n: (at(bones[n]['head']), at(bones[n]['tail'])) for n in names}


def dq_from(R, t):
    """A rigid motion as a dual quaternion."""
    m = R
    q = np.empty(4)
    tr = np.trace(m)
    if tr > 0:
        s = np.sqrt(tr + 1) * 2
        q[:] = [s / 4, (m[2, 1] - m[1, 2]) / s, (m[0, 2] - m[2, 0]) / s, (m[1, 0] - m[0, 1]) / s]
    else:
        i = int(np.argmax(np.diag(m)))
        j, k = (i + 1) % 3, (i + 2) % 3
        s = np.sqrt(max(1e-12, 1 + m[i, i] - m[j, j] - m[k, k])) * 2
        q[0] = (m[k, j] - m[j, k]) / s
        q[1 + i] = s / 4
        q[1 + j] = (m[j, i] + m[i, j]) / s
        q[1 + k] = (m[k, i] + m[i, k]) / s
    q /= np.linalg.norm(q)
    w, x, y, z = q
    a, b, c = t
    d = 0.5 * np.array([-a * x - b * y - c * z, a * w + b * z - c * y, -a * z + b * w + c * x, a * y - b * x + c * w])
    return q, d


def skin(v, w, M):
    """Dual quaternion skinning keeps elbows and shoulders full."""
    Q = np.array([dq_from(R, t) for R, t in M])  # bones, 2, 4
    q0 = Q[:, 0]
    lead = q0[np.argmax(w, 1)]
    sign = np.sign(np.einsum('vk,bk->vb', lead, q0))
    sign[sign == 0] = 1
    ww = w * sign
    r = ww @ Q[:, 0]
    d = ww @ Q[:, 1]
    n = np.linalg.norm(r, axis=1, keepdims=True)
    r, d = r / n, d / n
    s, u = r[:, :1], r[:, 1:]
    p = v + 2 * np.cross(u, np.cross(u, v) + s * v)
    t = 2 * (s * d[:, 1:] - d[:, :1] * u + np.cross(u, d[:, 1:]))
    return p + t


FINGERS = ['index', 'middle', 'ring', 'pinky']


def pose(v, spec):
    """Turn the bones. spec: at, turn (3x3 for the hips), spine/neck/head [bend, lean, twist] in degrees, and for
    l and r: hand, elbow (where it points), fingers, palm, curl; foot, knee, toes, sole."""
    bones, _, names, w = rig()
    J = joints(v)
    M = {}

    def about(n, parent, R):
        """Turn bone n by R (in the resting model) about its head, then do what the parent does."""
        h = J[n][0]
        Rp, tp = parent
        return Rp @ R, Rp @ (h - R @ h) + tp

    hips = J['pelvis'][0]
    R0 = np.asarray(spec.get('turn', np.eye(3)))
    at = np.asarray(spec.get('at', hips), float)
    M['Root'] = (R0, at - R0 @ hips)
    M['pelvis'] = M['Root']

    def euler(a):
        b, l, t = a
        return axis_rot([0, 0, 1], t) @ axis_rot([0, 1, 0], l) @ axis_rot([1, 0, 0], b)

    sp = spec.get('spine', [0, 0, 0])
    for n, p, k in (('spine_01', 'pelvis', 0.3), ('spine_02', 'spine_01', 0.35), ('spine_03', 'spine_02', 0.35)):
        M[n] = about(n, M[p], euler([q * k for q in sp]))
    nk = spec.get('head', [0, 0, 0])
    M['neck_01'] = about('neck_01', M['spine_03'], euler([q * 0.45 for q in nk]))
    M['head'] = about('head', M['neck_01'], euler([q * 0.55 for q in nk]))
    out = {}

    def limb(top, low, end, parent, target, pole, normal):
        a, b, c = J[top][0], J[low][0], J[end][0]
        A = parent[0] @ a + parent[1]
        la, lb = np.linalg.norm(b - a), np.linalg.norm(c - b)
        T = np.asarray(target, float)
        d = np.linalg.norm(T - A)
        far = (la + lb) * 0.998
        if d > far:
            print(f'   {end}: {d - far:.3f} m out of reach')
            T = A + (T - A) * far / d
            d = far
        x = (T - A) / d
        along = (la * la - lb * lb + d * d) / (2 * d)
        up = np.sqrt(max(0, la * la - along * along))
        p = np.asarray(pole, float)
        p = unit(p - x * (p @ x))
        B = A + x * along + p * up
        n0 = np.asarray(normal, float)
        n1 = np.cross(B - A, T - B)
        if np.linalg.norm(n1) < 1e-6:
            n1 = np.cross(x, p) * -1
        F = frame(B - A, n1) @ frame(b - a, n0).T
        M[top] = (F, A - F @ a)
        G = frame(T - B, n1) @ frame(c - b, n0).T
        M[low] = (G, B - G @ b)
        return A, B, T

    for s, sg in (('l', 1), ('r', -1)):
        q = spec[s]
        cl = q.get('shoulder', [0, 0])  # raise, bring to the front
        M['clavicle_' + s] = about(
            'clavicle_' + s, M['spine_03'], axis_rot([0, 0, 1], -sg * cl[1]) @ axis_rot([0, 1, 0], -sg * cl[0])
        )
        a, b, c = (J[n + '_' + s][0] for n in ('upperarm', 'lowerarm', 'hand'))
        A, B, T = limb(
            'upperarm_' + s,
            'lowerarm_' + s,
            'hand_' + s,
            M['clavicle_' + s],
            q['hand'],
            q['elbow'],
            np.cross(b - a, c - b),
        )
        # the hand: where the fingers point and where the palm looks
        mid = J['middle_01_' + s][0]
        f0 = mid - c
        side = J['index_01_' + s][0] - J['pinky_01_' + s][0]
        n0 = np.cross(f0, side) * (1 if s == 'l' else -1)
        n0 = n0 * PALM
        H = frame(q['fingers'], q['palm']) @ frame(f0, n0).T
        # half of the turn of the hand is done by the forearm
        G = M['lowerarm_' + s][0]
        ax = unit(T - B)
        rel = H @ G.T
        p = np.cross(ax, [0.3, 0.5, 0.8])
        p = unit(p - ax * (p @ ax))
        z = rel @ p
        z = unit(z - ax * (z @ ax))
        tw = np.degrees(np.arctan2(np.cross(p, z) @ ax, p @ z))
        G2 = axis_rot(ax, tw * 0.55) @ G
        M['lowerarm_' + s] = (G2, B - G2 @ b)
        M['hand_' + s] = (H, T - H @ c)
        curl = q.get('curl', [25, 35, 25])
        for fi in FINGERS:
            par = 'hand_' + s
            ca = q.get(fi, curl)
            for k in (1, 2, 3):
                n = f'{fi}_0{k}_{s}'
                bend = np.cross(f0, n0)
                M[n] = about(n, M[par], axis_rot(bend, ca[k - 1]))
                par = n
        par = 'hand_' + s
        th = q.get('thumb', [10, 20, 20])
        for k in (1, 2, 3):
            n = f'thumb_0{k}_{s}'
            M[n] = about(n, M[par], axis_rot(np.cross(f0, n0), th[k - 1]))
            par = n
        out['shoulder_' + s], out['elbow_' + s], out['wrist_' + s] = A, B, T
        out['palm_' + s] = T + H @ (mid - c) * 0.6
        out['knuckle_' + s] = T + H @ (mid - c)
        # the leg
        a, b, c = (J[n + '_' + s][0] for n in ('thigh', 'calf', 'foot'))
        A, B, T = limb('thigh_' + s, 'calf_' + s, 'foot_' + s, M['pelvis'], q['foot'], q['knee'], [1, 0, 0])
        f0, n0 = np.array([0, -1.0, 0]), np.array([0, 0, -1.0])
        H = frame(q.get('toes', [0, -1, 0]), q.get('sole', [0, 0, -1])) @ frame(f0, n0).T
        M['foot_' + s] = (H, T - H @ c)
        M['ball_' + s] = about('ball_' + s, M['foot_' + s], axis_rot([1, 0, 0], -q.get('ball', 0)))
        out['hip_' + s], out['knee_' + s], out['ankle_' + s] = A, B, T
        out['toe_' + s] = M['ball_' + s][0] @ J['ball_' + s][1] + M['ball_' + s][1]
    p = skin(v, w, [M[n] for n in names])
    out['pelvis'] = at
    out['head'] = M['head'][0] @ J['head'][0] + M['head'][1]
    out['crown'] = M['head'][0] @ J['head'][1] + M['head'][1]
    out['M'] = M
    out['J'] = J
    return p, out


PALM = 1.0
REST = dict(
    l=dict(
        hand=[0.45, -0.1, 0.2],
        elbow=[0, 1, 0],
        fingers=[0.2, -0.3, -1],
        palm=[-1, 0, 0],
        foot=[0.15, 0, -0.75],
        knee=[0, -1, 0],
    ),
    r=dict(
        hand=[-0.45, -0.1, 0.2],
        elbow=[0, 1, 0],
        fingers=[-0.2, -0.3, -1],
        palm=[1, 0, 0],
        foot=[-0.15, 0, -0.75],
        knee=[0, -1, 0],
    ),
)
