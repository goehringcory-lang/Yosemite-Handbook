"""A close look into the cooling magma: crystals grow until the melt is solid granite.
python crystals.py OUT_FOLDER WIDTH SAMPLES SECOND [...]      One unit is about 1 mm of rock. A drawing, not a photograph."""

import math, os, sys, time
import numpy as np
import bpy
import kit
from kit import Mat, Mesh, S
from story import *
from numba import njit, prange

FROM_, TO_ = 35.6, 41.2  # seconds of the film
BIO, HOR, PLA, KSP, QUA = range(5)  # biotite, hornblende, plagioclase, potassium feldspar, quartz
W0, H0 = 44.0, 24.75
NX, NY = 2000, 1125


def seeds():
    """Where each crystal begins, when, how fast it grows, and in what shape. Dark minerals come first, quartz last."""
    r = np.random.default_rng(16)
    o = []
    for kind, n, t0, t1, v0, v1, a0, a1 in (
        (HOR, 90, 0.0, 0.26, 0.40, 0.80, 2.4, 4.0),
        (BIO, 330, 0.02, 0.45, 0.35, 0.75, 1.0, 1.35),
        (PLA, 520, 0.02, 0.40, 0.75, 1.35, 1.25, 2.3),
        (KSP, 150, 0.06, 0.30, 1.2, 2.1, 1.2, 1.9),
        (QUA, 620, 0.20, 0.46, 1.1, 2.0, 0.85, 1.2),
    ):
        for _ in range(n):
            for _try in range(30):
                x, y = r.uniform(-1, W0 + 1), r.uniform(-1, H0 + 1)
                if not o or ((np.array([q[:2] for q in o]) - (x, y)) ** 2).sum(1).min() > (0.28 if kind != KSP else 1.6):
                    break
            o.append((x, y, r.uniform(t0, t1), r.uniform(v0, v1), r.uniform(a0, a1), r.uniform(0, math.pi), kind, r.random()))
    return np.array(o, "f8")


@njit(parallel=True, cache=True)
def grow(Q, nx, ny, w, h):
    """For every point: which crystal reaches it first, when, and where it lies inside that crystal."""
    who = np.zeros((ny, nx), np.int32)
    when = np.full((ny, nx), 1e9, np.float32)
    U = np.zeros((ny, nx), np.float32)
    V = np.zeros((ny, nx), np.float32)
    for j in prange(ny):
        y0 = (j + 0.5) / ny * h
        for i in range(nx):
            x0 = (i + 0.5) / nx * w
            x = x0 + 0.022 * math.sin(y0 * 3.1 + x0 * 1.3) + 0.008 * math.sin(y0 * 13.7 - x0 * 9.1)
            y = y0 + 0.022 * math.sin(x0 * 2.7 - y0 * 1.9) + 0.008 * math.sin(x0 * 14.3 + y0 * 8.3)
            for k in range(Q.shape[0]):
                dx = x - Q[k, 0]
                dy = y - Q[k, 1]
                if dx * dx + dy * dy > 26:
                    continue
                c = math.cos(Q[k, 5])
                s = math.sin(Q[k, 5])
                u = c * dx + s * dy
                v = -s * dx + c * dy
                a = math.sqrt(Q[k, 4])
                p = abs(u) / a
                q = abs(v) * a
                kind = int(Q[k, 6])
                if kind == 0:
                    d = max(q, p * 0.866 + q * 0.5)  # a six-sided plate
                elif kind == 1:
                    d = max(q * 1.0, p * 0.92 + q * 0.45)  # a needle with blunt points
                elif kind == 4:
                    d = 0.55 * max(q, p * 0.866 + q * 0.5) + 0.45 * math.sqrt(p * p + q * q)
                else:
                    d = max(max(p, q), (p + q) * 0.76)  # a tablet with cut corners
                t = Q[k, 2] + (d / Q[k, 3]) ** 1.25 * 0.36
                if t < when[j, i]:
                    when[j, i] = t
                    who[j, i] = k
                    U[j, i] = u
                    V[j, i] = v
    return who, when, U, V


class Crystals:
    def __init__(s):
        s.sc = kit.clean()
        s.cam = kit.Camera((0.1, 500))
        Q = s.Q = seeds()
        s.who, s.when, s.u, s.v = grow(Q, NX, NY, W0, H0)
        s.kind = Q[s.who, 6]
        r = np.random.default_rng(2)
        s.tip = r.normal(0, 0.030, (len(Q), 2))
        s.shade = Q[s.who, 7]
        s.y, s.x = np.mgrid[0:NY, 0:NX].astype("f8")
        s.x = (s.x + 0.5) / NX * W0 - W0 / 2
        s.y = H0 / 2 - (s.y + 0.5) / NY * H0
        s.when = s.when / max(1e-6, np.percentile(s.when, 99.7))
        print("crystals", len(Q), "share", [round(float((s.kind == k).mean()), 3) for k in range(5)])
        m = s.m = Mat("crystal")
        k = m.attr("kind")
        sh = m.attr("shade")
        u, v = m.attr("u"), m.attr("v")
        hot = m.attr("hot")
        p = m.pos()
        f = m.noise(p, 1.4, 6, 0.62)
        g = m.noise(p, 6.0, 4, 0.6)
        q = m.vec(u, v, sh * 30)
        lam = (v * 9.0 + sh * 5).sin() * 0.5 + 0.5
        cle = m.noise(m.vec(u * 0.5, v * 9, sh * 20), 1.0, 4, 0.6)
        pla = m.mix(lam * 0.30, m.mix(sh, (0.60, 0.575, 0.525), (0.82, 0.80, 0.75)), (0.50, 0.49, 0.47))
        ksp = m.mix(cle.step(0.35, 0.7) * 0.45, m.mix(sh, (0.66, 0.50, 0.40), (0.78, 0.62, 0.52)), (0.88, 0.76, 0.67))
        qua = m.mix(f.step(0.3, 0.7), (0.20, 0.205, 0.215), (0.40, 0.40, 0.41))
        bio = m.mix(cle.step(0.4, 0.75) * 0.6, (0.010, 0.008, 0.007), (0.060, 0.040, 0.025))
        hor = m.mix(cle.step(0.4, 0.7) * 0.5, (0.008, 0.014, 0.012), (0.035, 0.055, 0.045))
        is_ = lambda n: (k - n).abs().step(0.5, 0.3)
        c = m.mix(is_(1), m.mix(is_(0), m.mix(is_(2), m.mix(is_(3), qua, ksp), pla), bio), hor)
        c = m.mix(f.step(0.55, 0.8) * 0.22, c, (0.30, 0.27, 0.23))
        edge = m.attr("edge")
        c = m.mix(edge * 0.30, c, (0.12, 0.10, 0.085))
        glow = m.ramp(
            hot,
            [
                (0, (0, 0, 0)),
                (0.18, (0.10, 0.006, 0.001)),
                (0.42, (0.85, 0.060, 0.005)),
                (0.70, (1, 0.19, 0.014)),
                (1, (1, 0.42, 0.05)),
            ],
        )
        rough = m.mix(is_(4), m.mix(is_(0), (0.42,) * 3, (0.20,) * 3), (0.14,) * 3)
        m.out(
            c,
            rough=rough,
            spec=0.5,
            bump=m.bump(cle * 0.5 * is_(3) + lam * 0.25 * is_(2) + g * 0.35 + f * 0.4, 0.035, 0.6),
            glow=glow,
            power=hot * 1.1,
            coat=0.25,
        )
        m = s.melt = Mat("melt")
        p = m.pos()
        w = m.val("beat")
        a = m.noise(p, 0.16, 5, 0.55, warp=1.6, w=w * 0.25)
        b = m.noise(p, 0.7, 5, 0.6, warp=0.8, w=w * 0.4)
        t = m.val("temp", 1.0)
        h = ((a * 0.7 + b * 0.3).step(0.30, 0.70) * 0.75 + 0.30) * t
        m.light(
            m.ramp(
                h,
                [
                    (0, (0.05, 0.003, 0.001)),
                    (0.25, (0.40, 0.020, 0.002)),
                    (0.5, (1, 0.085, 0.006)),
                    (0.75, (1, 0.26, 0.02)),
                    (1, (1, 0.55, 0.10)),
                ],
            ),
            h * 2.2 + 0.15,
        )
        s.top = Mesh("crystals", s.m)
        s.pool = Mesh("pool", s.melt)
        g = np.linspace(-1, 1, 5)
        a, b = np.meshgrid(g * 30, -g * 18)
        s.pool.grid(np.stack([a, b, a * 0], -1))
        s.key = kit.area("key", 0, (-16, 15, 24), (0, 0, 0), 12, (1, 0.95, 0.87))
        s.rim = kit.area("rim", 0, (24, -5, 11), (0, 0, 0), 7, (0.62, 0.78, 1.0))
        kit.world((0.35, 0.45, 0.6), 0.12)

    def frame(s, t):
        k = float(np.clip((t - FROM_) / (TO_ - FROM_), 0, 1))
        grown = mix(0.055, 1.10, float(smooth(-0.10, 1.05, k * 0.88 / 0.88)) ** 1.15)
        age = grown - s.when
        solid = age > 0
        lift = 1 - np.exp(-np.clip(age, 0, 9) / 0.045)
        tx, ty = s.tip[s.who, 0], s.tip[s.who, 1]
        z = np.where(solid, 0.06 + 0.62 * lift + (tx * s.u + ty * s.v) * lift, -0.30)
        s.top.grid(np.stack([s.x, s.y, z], -1))
        cool = mix(1.0, 0.30, float(smooth(0.25, 0.95, k)))
        dim = 1 - float(smooth(0.62, 0.93, k))
        hot = np.where(solid, np.exp(-np.clip(age, 0, 9) / mix(0.13, 0.05, k)) * 0.85 + 0.16 * dim, 1) * dim * cool
        w = s.who
        e = np.zeros_like(s.when)
        e[1:, 1:] = (w[1:, 1:] != w[:-1, 1:]) | (w[1:, 1:] != w[1:, :-1])
        s.top.attr(kind=s.kind, shade=s.shade, u=s.u, v=s.v, hot=hot, edge=e * lift)
        s.melt.set(beat=t, temp=cool)
        s.key.data.energy = mix(1200, 5400, float(smooth(0.15, 0.95, k)))
        s.rim.data.energy = mix(400, 2200, float(smooth(0.2, 0.9, k)))
        wd = math.exp(mix(math.log(11.0), math.log(26.5), float(smooth(0.10, 1, k))))
        a = math.radians(mix(27, 14, k))
        d = wd * 1.7
        x0 = mix(-1.6, -0.8, k)
        s.cam.aim((x0 + 0.12 * d * math.sin(k * 2 - 1), -d * math.sin(a), d * math.cos(a)), (x0, 0.25, 0.3), wd)


if __name__ == "__main__":
    out, W, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    os.makedirs(out, exist_ok=True)
    T = []
    for a in sys.argv[4:]:
        T += list(np.arange(*[float(v) for v in a.split(":")])) if ":" in a else [float(a)]
    w = Crystals()
    kit.setup(W, round(W * 9 / 16), spp, black=False)
    for t in T:
        a = time.time()
        w.frame(t)
        b = time.time()
        kit.picture(f"{out}/{t:07.3f}.exr")
        print(f"{t:.2f} s  {ago(t):.1f} Ma  build {b - a:.1f}  render {time.time() - b:.1f}", flush=True)
