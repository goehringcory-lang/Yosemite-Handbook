"""Puts the finished pictures together: fills in the pictures between them, dissolves from scene to scene, and grades the light.

python film.py OUT.y4m|OUT.mkv WIDTH FPS [FROM TO]      raw_slice/, raw_crystals/, raw_valley/ -> one very fine film
python film.py still SECOND WIDTH OUT.jpg|png|webp"""

import sys, glob, os, subprocess
from concurrent.futures import ProcessPoolExecutor
import numpy as np, cv2
import grade
from story import LENGTH, smooth

# scene, from second, to second. Where two overlap, the second one fades in.
CUTS = [("slice", 0.0, 35.75), ("crystals", 35.15, 41.15), ("slice", 40.55, 85.1), ("valley", 84.0, LENGTH + 0.5)]
# how much light the slice and the Valley get, in stops: more where no magma glows, less where ice does (second, stops)
LIGHT = [(0, 0.85), (9, 0.8), (14, 0.45), (16, 0.35), (61, 0.35), (65.5, 0.6), (69, 0.85), (73, 1.0), (77, 1.1), (85.5, 1.1)]
LIGHT_VALLEY = [(84, 0.65), (92.5, 0.6), (95, 0.35), (115.5, 0.35), (117.5, 0.5), (129.5, 0.5)]
HAVE = {}


def pictures(scene):
    if scene not in HAVE:
        f = sorted(glob.glob(f"{os.environ.get('RAW', 'raw')}_{scene}/*[0-9].exr"))
        HAVE[scene] = (np.array([float(q.split("/")[-1][:-4]) for q in f]), f)
    return HAVE[scene]


_g = {}


def graded(path, w):
    """One finished picture, as floats from 0 to 1. The last few are kept."""
    k = (path, w)
    if k not in _g:
        while len(_g) > 6:
            _g.pop(next(iter(_g)))
        a = grade.read(path)
        h, w0 = a.shape[:2]
        t = float(path.split("/")[-1][:-4])
        light = float(np.interp(t, *zip(*(LIGHT if "slice" in path else LIGHT_VALLEY)))) if "crystals" not in path else 0.35
        a = grade.finish(a, exposure=light, back=grade.background(h, w0))
        _g[k] = (
            a if w == w0 else cv2.resize(a, (w, round(w * h / w0)), interpolation=cv2.INTER_AREA if w < w0 else cv2.INTER_CUBIC)
        )
    return _g[k]


_f = {}


def flows(p, q, w):
    """How the picture moves from p to q, and back."""
    k = (p, q, w)
    if k not in _f:
        while len(_f) > 3:
            _f.pop(next(iter(_f)))
        a, b = [cv2.cvtColor((np.clip(graded(v, w), 0, 1) * 255).astype("u1"), cv2.COLOR_RGB2GRAY) for v in (p, q)]
        d = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
        d.setFinestScale(1)
        _f[k] = d.calc(a, b, None), d.calc(b, a, None)
    return _f[k]


def scene_at(scene, t, w):
    """The picture of one scene at any second: the two pictures around it, each moved toward that second, and blended."""
    T, F = pictures(scene)
    i = int(np.searchsorted(T, t + 1e-4)) - 1
    i = max(0, min(i, len(T) - 1))
    if i + 1 >= len(T) or abs(T[i] - t) < 0.004 or t < T[i]:
        return graded(F[i], w)
    k = float((t - T[i]) / (T[i + 1] - T[i]))
    a, b = graded(F[i], w), graded(F[i + 1], w)
    f, g = flows(F[i], F[i + 1], w)
    h, w_ = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w_].astype("f4")
    ft0, ft1 = -(1 - k) * k * f + k * k * g, (1 - k) ** 2 * f - k * (1 - k) * g  # where each point of the new picture comes from

    def moved(im, v):  # the picture, and how sure it is: nothing is known beyond its edges
        px, py = x + v[..., 0], y + v[..., 1]
        edge = np.minimum(np.minimum(px, w_ - 1 - px), np.minimum(py, h - 1 - py))
        return (
            cv2.remap(im, px, py, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE),
            np.clip(edge / 4 + 1, 0.001, 1)[..., None],
        )

    A, sa = moved(a, ft0)
    B, sb = moved(b, ft1)
    sa = sa * (1 - k)
    sb = sb * k
    return (A * sa + B * sb) / (sa + sb)


def picture_at(t, w):
    o = None
    for j, (s, a, b) in enumerate(CUTS):
        if a <= t <= b:
            p = scene_at(s, t, w)
            if o is None:
                o = p
            else:
                k = float(smooth(a, CUTS[j - 1][2], t))
                o = o * (1 - k) + p * k
    if t < 0.5:
        o = o * float(smooth(-0.25, 0.5, t))
    return o


def piece(a):
    out, w, fps, i0, i1 = a
    cv2.setNumThreads(1)
    h = round(w * 9 / 16) // 2 * 2
    r = np.random.default_rng(i0)
    p = subprocess.Popen(
        [
            "ffmpeg",
            "-y",
            "-loglevel",
            "error",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            f"{w}x{h}",
            "-r",
            str(fps),
            "-i",
            "-",
            "-vf",
            "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
            "-colorspace",
            "bt709",
            "-color_primaries",
            "bt709",
            "-color_trc",
            "bt709",
            "-color_range",
            "tv",
            "-c:v",
            "libx264",
            "-threads",
            "1",
            "-preset",
            "veryfast",
            "-crf",
            "8",
            out,
        ],
        stdin=subprocess.PIPE,
    )
    for i in range(i0, i1):
        q = picture_at(i / fps, w)[:h]
        q = q * 255 + r.random(q.shape[:2], "f4")[..., None] - 0.5
        p.stdin.write(np.clip(q + 0.5, 0, 255).astype("u1").tobytes())  # a trace of noise, so that dark skies show no steps
    p.stdin.close()
    p.wait()
    return out


if __name__ == "__main__":
    if sys.argv[1] == "still":
        q = picture_at(float(sys.argv[2]), int(sys.argv[3]))
        cv2.imwrite(
            sys.argv[4],
            (np.clip(q, 0, 1) * 255 + 0.5).astype("u1")[..., ::-1],
            [cv2.IMWRITE_WEBP_QUALITY, 63] if sys.argv[4].endswith("webp") else [cv2.IMWRITE_JPEG_QUALITY, 93],
        )
        sys.exit()
    out, w, fps = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    a, b = [float(v) for v in sys.argv[4:6]] if len(sys.argv) > 5 else (0.0, LENGTH)
    n0, n1 = round(a * fps), round(b * fps)
    step = fps * 2
    jobs = [(f"{out}.{i:05d}.mkv", w, fps, i, min(n1, i + step)) for i in range(n0, n1, step)]
    with ProcessPoolExecutor(int(os.environ.get("WORKERS", 4))) as p:
        parts = list(p.map(piece, jobs))
    open(out + ".txt", "w").write("".join(f"file '{os.path.abspath(q)}'\n" for q in parts))
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", out + ".txt", "-c", "copy", out], check=True
    )
    [os.remove(q) for q in parts + [out + ".txt"]]
    print(out, n1 - n0, "pictures")
