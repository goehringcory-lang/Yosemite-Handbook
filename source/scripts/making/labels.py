"""The names that stand on the film: what each one says, when it shows, and where its place is in the picture.

python labels.py OUT.json          writes the names with their places, four times a second
python labels.py draw FOLDER OUT.png [COLUMNS]     draws the names on the finished pictures of a folder, as a check

A place is given as parts of the picture: 0, 0 is the upper left corner and 1, 1 the lower right one."""

import json, math, sys, glob
import numpy as np
from story import *
import earth, valley, slice as cut
from earth import State, XS, YS, HEART, VOLCANOES, hot_spot
from crystals import FROM_, TO_


# ---------- the three cameras, in numbers
def see(eye, look, focus, shift, p, lift=0.0):
    """Where a point lies in the picture. focus: the lens, in widths of the picture."""
    eye, look, p = [np.array(v, "f8") for v in (eye, look, p)]
    d = look - eye
    d /= np.linalg.norm(d)
    r = np.cross(d, (0, 0, 1))
    r /= np.linalg.norm(r)
    u = np.cross(r, d)
    v = p - eye
    z = v @ d
    return 0.5 + focus * (v @ r) / z - shift, 0.5 - (focus * (v @ u) / z + lift) * 16 / 9


def slice_camera(t):
    cx, cz, width, turn, high, behind = cut.view(t)
    el, az = math.radians(high), math.radians(turn)
    d = width * 1.42 / 10
    look = np.array((cx / 10, (cut.FRONT + behind) / 10, cz / 10))
    return look + d * np.array((math.sin(az) * math.cos(el), -math.cos(az) * math.cos(el), math.sin(el))), look, 1.42, cut.SHIFT


def crystal_camera(t):
    k = float(np.clip((t - FROM_) / (TO_ - FROM_), 0, 1))
    wd = math.exp(mix(math.log(11.0), math.log(26.5), float(smooth(0.10, 1, k))))
    a = math.radians(mix(27, 14, k))
    d = wd * 1.7
    x0 = mix(-1.6, -0.8, k)
    at_ = np.array((x0 + 0.12 * d * math.sin(k * 2 - 1), -d * math.sin(a), d * math.cos(a)))
    look = np.array((x0, 0.25, 0.3))
    return at_, look, float(np.linalg.norm(look - at_)) / wd, 0.0


def valley_camera(t):
    cx, cz, ch, ax, az, ah, lens, _ = valley.view(t)
    return valley.P(cx, cz, ch * 1000), valley.P(ax, az, ah * 1000), lens / 36, -0.055, valley.lift(t)


# ---------- places on the slice of the Earth: x km east, y km behind the cut face, z km up
_now = {}


def world(t):
    if _now.get("t") != t:
        st = State(t, cut.view(t)[2])
        h = st.up(st.land())
        _now.update(t=t, st=st, h=h)
    return _now["st"], _now["h"]


def on_land(x, y=0.0, up=0.0):
    def f(t):
        st, h = world(t)
        j = int(np.argmin(np.abs(YS - y)))
        return x / 10, y / 10, float(np.interp(x, XS, h[j])) + up / 10

    return f


def inside(x, z, moves=True):
    def f(t):
        st, _ = world(t)
        return x / 10, -0.09, -(z - (float(st.lift(x)) if moves else 0)) / 10

    return f


def on_plate(l, d):
    def f(t):
        st, _ = world(t)
        a, b = st.plate(l(t) if callable(l) else l, d)
        return float(a) / 10, -0.09, -float(b) / 10

    return f


def magma(t):
    st, _ = world(t)
    x, z, _h = hot_spot(t)
    return x / 10, -0.3, -(z - float(st.lift(x))) / 10


at_z = lambda x, z, y=-0.6: (lambda t: (x / 10, y / 10, z / 10))


# ---------- places in the Valley: km east, km south, height in m
def in_valley(x, z, h=None, up=0.0):
    def f(t):
        q = valley.state(t)
        L = valley.L
        g = L["upland"] + (L["canyon"] - L["upland"]) * q["carve"]
        g = g + (L["rock"] - g) * q["dig"]
        j, i = int(np.argmin(np.abs(valley.ZS - z))), int(np.argmin(np.abs(valley.XS - x)))
        if h is None:
            return valley.P(x, z, float(max(g[j, i], L["now"][j, i] if q["fill"] >= 1 else -9e9)) + up)
        return valley.P(x, z, h + up)

    return f


def on_cut(z, what):
    def f(t):
        c = valley.view(t)[-1]
        i = int(np.searchsorted(valley.XS, c))
        j = int(np.argmin(np.abs(valley.ZS - z)))
        return valley.P(c, z, what(j, i, t))

    return f


r = lambda c, k: at(c, k)
S, C, V = slice_camera, crystal_camera, valley_camera
# camera, from second, to second, the name, a smaller second line, the side of the place on which the words stand, the place
NAMES = [
    (S, 0.5, 6.6, "Ancient ocean", "", "up", at_z(126, 0, 10)),
    (S, 2.6, 8.6, "Sand, mud, and lime settle", "", "down", on_land(150, 0, -1.4)),
    (S, 3.6, 8.8, "Edge of the continent", "", "up", on_land(176, 6)),
    (S, 0.4, 3.8, "Bare land", "plants spread over it later", "up", on_land(182, 30)),
    (
        S,
        10.6,
        22.0,
        "Farallon Plate",
        "ocean floor",
        "down",
        on_plate(lambda t: follow([(10, -14), (14, -36), (17.5, -20), (22, 62)], t), 26),
    ),
    (
        S,
        11.0,
        21.4,
        "North American Plate",
        "",
        "up",
        lambda t: inside(follow([(11, 250), (14, 292), (17, 293), (21.4, 290)], t), 18)(t),
    ),
    (S, 11.4, 16.0, "Trench", "", "up", at_z(98, -1.0)),
    (S, 13.0, 19.4, "Water leaves the plate", "", "left", on_plate(140, -9)),
    (S, 13.4, 18.4, "Mantle", "solid rock that flows slowly", "left", at_z(119, -88)),
    (
        S,
        14.8,
        20.8,
        "Hot rock melts",
        "",
        "right",
        lambda t: at_z(follow([(14.8, 266), (18.6, 270)], t), follow([(14.8, -106), (17, -103), (18.6, -96), (20.8, -91)], t))(t),
    ),
    (
        S,
        21.0,
        24.0,
        "Magma rises",
        "",
        "right",
        lambda t: at_z(follow([(21, 257), (22.5, 262), (24, 264.4)], t), follow([(21, -69), (22.5, -60), (24, -53.3)], t))(t),
    ),
    (S, 23.8, 26.6, "Magma pools", "at the base of the crust", "up", at_z(273, -44.8)),
    (S, 19.6, 21.8, "Volcanoes", "", "up", on_land(262, 41, -0.2)),
    (S, 25.4, 34.0, "Old seafloor, folded and baked", "", "left", inside(219, 4.6)),
    (S, 28.6, 35.0, "Magma chamber", "3 to 10 miles down", "right", magma),
    (S, 29.0, 34.4, "Volcano", "", "left", on_land(230.5, 0, 0.1)),
    (C, 38.2, 40.6, "Potassium feldspar", "pink", "up", lambda t: (-3.49, 3.02, 0.68)),
    (C, 38.4, 40.6, "Plagioclase feldspar", "white", "left", lambda t: (-0.81, 0.88, 0.68)),
    (C, 38.0, 40.6, "Hornblende", "black needles", "left", lambda t: (-3.96, -1.72, 0.68)),
    (C, 38.0, 40.6, "Biotite", "black mica", "right", lambda t: (2.29, 0.21, 0.68)),
    (C, 38.8, 40.6, "Quartz", "gray, the last to grow", "right", lambda t: (5.79, 2.36, 0.68)),
    (S, 41.6, 47.6, "El Capitan Granite", "about 106 million years old", "down", inside(242.6, 11.5)),
    (S, 41.6, 44.4, "Foothill granites", "", "down", inside(232, 12)),
    (S, 51.2, 56.4, "Kuna Crest Granodiorite", "95 to 93 million years old", "left", inside(250.9, 10.5)),
    (S, 55.2, 61.2, "Half Dome Granodiorite", "93 to 89 million years old", "right", inside(265.4, 10.6)),
    (S, 58.4, 62.4, "Cathedral Peak Granodiorite", "88 to 86 million years old", "up", inside(259.5, 8.4)),
    (S, 64.2, 67.8, "Farallon Plate flattens out", "", "down", on_plate(150, 26)),
    (S, 63.6, 67.4, "Volcanoes go quiet", "", "up", on_land(262, 41, -0.2)),
    (
        S,
        69.4,
        75.4,
        "Mountains that wore away",
        "",
        "up",
        lambda t: (24.6, 0.0, (float(np.interp(246, XS, earth.WORN[0][3])) * world(t)[0].tall + world(t)[0].removed * 0.75) / 10),
    ),
    (S, 73.0, 77.0, "Granite reaches daylight", "", "down", on_land(242, 0, -1.2)),
    (S, 79.6, 82.8, "Faults", "", "right", inside(289.5, 6, False)),
    (S, 79.8, 83.4, "Sierra crest", "", "up", on_land(284, 4)),
    (S, 79.8, 83.2, "Central Valley", "", "up", on_land(196, 14)),
    (V, 86.2, 92.6, "Merced River", "", "right", in_valley(29.6, 50.93)),
    (V, 87.6, 95.0, "The land before the canyon", "", "up", on_cut(50.2, lambda j, i, t: valley.L["upland"][j, i])),
    (V, 97.2, 99.8, "Ice reaches the rim", "", "down", on_cut(50.95, lambda j, i, t: 2050)),
    (V, 96.4, 104.4, "Half Dome", "", "up", in_valley(34.33, 50.34)),
    (V, 97.0, 100.2, "Clouds Rest", "", "left", in_valley(38.25, 48.02)),
    (V, 101.0, 104.0, "River canyon before the ice", "", "up", on_cut(51.6, lambda j, i, t: valley.L["canyon"][j, i])),
    (V, 102.2, 104.0, "Deep lake", "", "down", on_cut(50.95, lambda j, i, t: 1140)),
    (V, 104.4, 110.6, "Sand and mud", "up to 2,000 feet", "down", on_cut(50.95, lambda j, i, t: 1090)),
    (V, 112.2, 115.2, "Last glacier to reach the Valley", "", "up", on_cut(51.0, lambda j, i, t: valley.L["last"][j, i] - 60)),
    (V, 116.6, 118.6, "Lake behind a moraine", "", "up", in_valley(29.3, 51.0, 1218)),
    (V, 124.4, 129.2, "Half Dome", "", "up", in_valley(34.33, 50.34)),
    (V, 124.8, 129.2, "El Capitan", "", "up", in_valley(25.06, 51.41)),
    (V, 125.2, 129.2, "Bridalveil Fall", "", "right", in_valley(24.21, 53.32, 1400)),
]


def place(n, t):
    cam, *_, f = n
    eye, look, focus, shift, *lift = cam(t)
    return see(eye, look, focus, shift, f(t), *lift)


if __name__ == "__main__":
    if sys.argv[1] != "draw":
        STEP = 0.25
        O = []
        for n in NAMES:
            t0, t1 = n[1], min(n[2], LENGTH)
            T = [t0 + i * STEP for i in range(int(math.ceil((t1 - t0) / STEP)) + 1)]
            q = [v for t in T for v in (round(float(c) * 1000) for c in place(n, t))]
            O.append(dict(a=t0, b=t1, t=n[3], s=n[5], p=q, **({"u": n[4]} if n[4] else {})))
        json.dump(dict(step=STEP, names=O), open(sys.argv[1], "w"), ensure_ascii=False, separators=(",", ":"))
        print(len(O), "names", sum(len(o["p"]) // 2 for o in O), "places")
        sys.exit()
    if sys.argv[1] == "draw":
        import cv2, grade

        P = []
        font = 0
        for q in sorted(glob.glob(sys.argv[2] + "/*[0-9].exr")):
            t = float(q.split("/")[-1][:-4])
            a = grade.read(q)
            h, w = a.shape[:2]
            b = (grade.finish(a, back=grade.background(h, w)) * 255).astype("u1")
            b = cv2.resize(b, (800, 450))
            w, h = 800, 450
            b = b.copy()
            for n in NAMES:
                if not n[1] <= t <= n[2]:
                    continue
                x, y = place(n, t)
                x, y = int(x * w), int(y * h)
                (tw, th), _ = cv2.getTextSize(n[3], font, 0.48, 1)
                g = 26
                X, Y = {
                    "up": (x - tw // 2, y - g),
                    "down": (x - tw // 2, y + g + th),
                    "left": (x - g - tw, y + th // 2),
                    "right": (x + g, y + th // 2),
                }[n[5]]
                cv2.circle(b, (x, y), 4, (255, 255, 255), -1, cv2.LINE_AA)
                cv2.putText(b, n[3], (X, Y), font, 0.48, (0, 0, 0), 4, cv2.LINE_AA)
                cv2.putText(b, n[3], (X, Y), font, 0.48, (255, 255, 255), 1, cv2.LINE_AA)
            cv2.putText(b, f"{t:.2f}", (8, h - 8), 0, 0.5, (255, 255, 0), 1, cv2.LINE_AA)
            P.append(b)
        c = int(sys.argv[4]) if len(sys.argv) > 4 else 2
        while len(P) % c:
            P.append(np.zeros_like(P[0]))
        cv2.imwrite(sys.argv[3], np.concatenate([np.concatenate(P[i : i + c], 1) for i in range(0, len(P), c)])[..., ::-1])
        sys.exit()
