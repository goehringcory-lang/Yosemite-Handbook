"""Writes the ages, the headlines, and the names on the film, for a copy that can be shown on its own.

python titles.py MASTER.mkv OUT.mp4 [FROM TO]      needs out/names.json (labels.py), out/story.json (chapters.mjs), and fonts/"""

import json, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1600, 900, 24
N = json.load(open("out/names.json"))
STORY = json.load(open("out/story.json"))
PARTS = STORY["parts"]
LENGTH = PARTS[-1]["to"]
HOLD = 5
TONES = dict(
    sea="#2f6f8f",
    plate="#3c4f52",
    first="#b8501c",
    repeat="#d06a1a",
    quiet="#6f6a66",
    worn="#8a6d4b",
    tilt="#74553a",
    river="#2c7a74",
    ice="#4f86ad",
    today="#4a7a3a",
)
END = [
    "The Yosemite Handbook",
    "Rendered in Blender. Today’s land: US Geological Survey elevation data and lidar scan.",
    "Colors: contains modified Copernicus Sentinel data 2025. Earlier landscapes and everything",
    "underground are drawings based on published studies.",
]


def font(name, size, weight):
    f = ImageFont.truetype(f"fonts/{name}.ttf", size)
    f.set_variation_by_axes([weight])
    return f


AGE, HEAD, NAME, SMALL, BIG = (
    font("np", 50, 650),
    font("np", 31, 560),
    font("np", 23, 600),
    font("ss", 20, 420),
    font("np", 78, 700),
)
clamp = lambda v, a=0.0, b=1.0: max(a, min(b, v))
GAP = 32
SIDES = dict(up="up down right left", down="down up right left", left="left right up down", right="right left up down")
FREE = (24, 24, W - 24, H - 178)


def measure(n):
    a, b = NAME.getlength(n["t"]), SMALL.getlength(n["u"]) if "u" in n else 0
    return int(max(a, b)) + 26, 34 + (24 if b else 0)


def spot(n, s):
    k = min(len(n["p"]) / 2 - 1.001, (s - n["a"]) / N["step"])
    i = int(k)
    f = k - i
    q = n["p"]
    return [(q[2 * i + j] * (1 - f) + q[2 * i + 2 + j] * f) / 1000 * (W, H)[j] for j in (0, 1)]


def room(n, side, x, y):
    """The box that a name fills on one side of its place, or None if it leaves the picture or meets the words."""
    if not (8 < x < W - 8 and 8 < y < FREE[3]):
        return None
    w, h = n["w"], n["h"]
    l = x - GAP - w if side == "left" else x + GAP if side == "right" else x - w / 2
    if side in ("up", "down"):
        l += clamp(FREE[0] - l, 0, w / 2 - 18) - clamp(l + w - FREE[2], 0, w / 2 - 18)
    t = y - GAP - h if side == "up" else y + GAP if side == "down" else y - h / 2
    return None if l < FREE[0] - 1 or l + w > FREE[2] + 1 or t < FREE[1] or t + h > FREE[3] else (l, t, l + w, t + h)


for n in N["names"]:
    n["w"], n["h"] = measure(n)
    T = [min(n["b"], n["a"] + i * N["step"]) for i in range(len(n["p"]) // 2)]
    good = lambda side: sum(room(n, side, *spot(n, s)) is not None for s in T)
    n["side"] = next((s for s in SIDES[n["s"]].split() if good(s) >= 0.85 * len(T)), max(SIDES[n["s"]].split(), key=good))

SHADE = Image.fromarray(
    np.concatenate([np.zeros((H - 230, W), "u1"), np.repeat((np.linspace(0, 1, 230) ** 0.8 * 200).astype("u1")[:, None], W, 1)])
)


def words(d, xy, text, f, alpha=1.0):
    d.text(
        (xy[0], xy[1] + 1),
        text,
        font=f,
        fill=(0, 0, 0, int(150 * alpha)),
        stroke_width=2,
        stroke_fill=(0, 0, 0, int(110 * alpha)),
    )
    d.text(xy, text, font=f, fill=(255, 255, 255, int(255 * alpha)))


_parts = {}


def headline(age, part):
    """The words at the foot of the picture. They change a few times a second at most, so each one is drawn once."""
    k = (age, part["id"])
    if k not in _parts:
        while len(_parts) > 8:
            _parts.pop(next(iter(_parts)))
        o = Image.new("RGBA", (W, H))
        o.paste((4, 7, 8, 255), (0, 0), SHADE)
        d = ImageDraw.Draw(o)
        words(d, (48, H - 146), age, AGE)
        words(d, (48, H - 86), part["title"], HEAD)
        _parts[k] = o
    return _parts[k]


def paint(rgb, s):
    im = Image.fromarray(rgb).convert("RGBA")
    t = min(s, LENGTH - 0.001)
    part = next(p for p in PARTS if t < p["to"])
    over = s - LENGTH
    im.alpha_composite(headline(STORY["age"][min(len(STORY["age"]) - 1, int(t * 24))], part))
    d = ImageDraw.Draw(im, "RGBA")
    taken = []
    for n in N["names"]:  # the names
        if not n["a"] <= t <= n["b"] or over > 0:
            continue
        x, y = spot(n, t)
        o = room(n, n["side"], x, y)
        k = clamp(min((t - n["a"]) * 3, (n["b"] - t) * 3))
        if not o or k <= 0 or any(o[0] < q[2] and q[0] < o[2] and o[1] < q[3] and q[1] < o[3] for q in taken):
            continue
        taken.append(o)
        g = {"up": (x, y - GAP), "down": (x, y + GAP), "left": (x - GAP, y), "right": (x + GAP, y)}[n["side"]]
        d.line([(x, y), g], fill=(255, 255, 255, int(235 * k)), width=2)
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(0, 0, 0, int(120 * k)))
        d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(255, 255, 255, int(255 * k)))
        d.rounded_rectangle(o, 8, fill=(8, 12, 14, int(175 * k)))
        d.text(((o[0] + o[2]) / 2, o[1] + 17), n["t"], font=NAME, fill=(255, 255, 255, int(255 * k)), anchor="mm")
        if "u" in n:
            d.text(((o[0] + o[2]) / 2, o[1] + 42), n["u"], font=SMALL, fill=(223, 229, 230, int(255 * k)), anchor="mm")
    for p in PARTS:
        x0, x1 = 48 + (W - 96) * p["from"] / LENGTH, 48 + (W - 96) * p["to"] / LENGTH - 2
        d.rectangle([x0, H - 30, x1, H - 24], fill=TONES[p["id"]] + "99")
        t > p["from"] and d.rectangle([x0, H - 30, min(x1, 48 + (W - 96) * t / LENGTH), H - 24], fill="#f2f5f5")
    if s < 4.2:
        k = clamp(min((s - 0.3) * 1.5, (4.2 - s) * 1.5))
        words(d, (48, 60), "How Yosemite formed", BIG, k)
        words(d, (52, 152), "500 million years in two minutes", HEAD, k)
    if over > 0:  # the last picture stays while the credits show
        k = clamp(over * 1.2)
        im.alpha_composite(Image.new("RGBA", (W, H), (4, 7, 8, int(150 * k))))
        d = ImageDraw.Draw(im, "RGBA")
        words(d, (48, 60), END[0], BIG, k)
        [words(d, (52, 162 + 38 * i), q, font("ss", 27, 450), k) for i, q in enumerate(END[1:])]
    return np.asarray(im.convert("RGB"))


if __name__ == "__main__":
    src, out = sys.argv[1:3]
    a, b = [float(v) for v in sys.argv[3:5]] if len(sys.argv) > 4 else (0.0, LENGTH + HOLD)
    start = float(sys.argv[5]) if len(sys.argv) > 5 else 0.0  # start: the second at which the master begins
    r = subprocess.Popen(
        [
            "ffmpeg",
            "-loglevel",
            "error",
            "-ss",
            str(a - start),
            "-i",
            src,
            "-vf",
            f"scale={W}:{H}:in_color_matrix=bt709:out_range=full",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-",
        ],
        stdout=subprocess.PIPE,
    )
    w = subprocess.Popen(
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
            f"{W}x{H}",
            "-r",
            str(FPS),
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
            "-c:v",
            "libx264",
            "-preset",
            "medium",
            "-crf",
            "22",
            "-profile:v",
            "high",
            "-movflags",
            "+faststart",
            out,
        ],
        stdin=subprocess.PIPE,
    )
    last = None
    for i in range(round((b - a) * FPS)):
        q = r.stdout.read(W * H * 3)
        if len(q) == W * H * 3:
            last = np.frombuffer(q, "u1").reshape(H, W, 3)
        if last is None:
            break
        w.stdin.write(paint(last, a + i / FPS).tobytes())
    w.stdin.close()
    w.wait()
    r.kill()
