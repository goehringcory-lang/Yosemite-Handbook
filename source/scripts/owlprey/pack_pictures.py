"""Pictures of the two prey scenes on the Great Gray Owl page: data/d_owlpics.json.

  python3 pack_pictures.py MEADOW_FOLDER ANIMAL_FOLDER REPORT_PHOTO.jpg data/d_owlpics.json

MEADOW_FOLDER and ANIMAL_FOLDER hold what render_meadow.py, render_animals.py and render_owl.py made. REPORT_PHOTO is the
camera photograph on page 40 of the report (doi.org/10.36967/2317846, a work of the National Park Service). The line at
its lower edge names the camera, so only the middle of the photograph is used, and nothing that the file says about itself.
"""

import base64
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

# the light of the hour: strength of red, green and blue, and how much brighter the dark parts become
MOOD = {
    "night": ((0.66, 0.9, 1.45), 0.92),
    "twilight": ((0.98, 0.9, 1.2), 0.94),
    "lowsun": ((1.3, 1.02, 0.72), 0.9),
    "morning": ((1.03, 0.97, 0.86), 1.06),
    "noon": ((0.94, 0.94, 0.9), 1.08),
    "evening": ((1.06, 0.96, 0.8), 1.06),
}


def webp(im, quality):
    out = io.BytesIO()
    im.save(out, "WEBP", quality=quality, method=6)
    return out.getvalue()


def link(data):
    return "data:image/webp;base64," + base64.b64encode(data).decode()


def meadow(folder):
    out = {}
    for name, (tint, gamma) in MOOD.items():
        a = np.asarray(Image.open(folder / f"{name}.png").convert("RGBA"), "f4") / 255
        seen, c = a[..., 3:], a[..., :3]
        c = np.clip((c**gamma) * np.array(tint, "f4"), 0, 1)
        c = c * (seen > 0.02) + np.array((0.04, 0.06, 0.05)) * (seen <= 0.02)  # calm color where the sky will be
        im = Image.fromarray((c * 255).round().astype("u1"))
        out[name] = webp(im, 74 if name in ("night", "twilight", "lowsun") else 62)
        mask = seen[..., 0]
    # one outline for all hours: white, and as solid as the trees are
    m = np.zeros((*mask.shape, 4), "u1")
    m[..., 3] = (mask * 255).round()
    buf = io.BytesIO()
    Image.fromarray(m, "RGBA").save(buf, "WEBP", lossless=False, quality=1, alpha_quality=62, method=6)
    out["mask"] = buf.getvalue()
    return out


# width of each picture in pixels. The four prey animals keep one scale: 31 pixels for a centimeter
WIDTH = {"owl": 1500, "gopher": 636, "vole": 518, "mouse": 499, "shrew": 360, "weasel": 300, "skunk": 300, "fox": 270, "chipmunk": 250}


def animals(folder):
    """clear edges stay as they are, because the scene counts them in the size of an animal. Only the owl's are cut off."""
    out = {}
    for name, width in WIDTH.items():
        im = Image.open(folder / f"{name}.png").convert("RGBA")
        if name == "owl":
            im = im.crop(im.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
        im = im.resize((width, round(width * im.height / im.width)), Image.LANCZOS)
        out[name] = webp(im, 74 if name == "owl" else 80)
    return out


def photograph(path):
    im = Image.open(path).convert("RGB").crop((520, 210, 1720, 930))
    im = im.resize((680, 408), Image.LANCZOS)
    return Image.frombytes("RGB", im.size, im.tobytes())  # pixels only


def main(meadow_folder, animal_folder, photo, target):
    data = {"meadow": {k: link(v) for k, v in meadow(Path(meadow_folder)).items()}}
    data["animals"] = {k: link(v) for k, v in animals(Path(animal_folder)).items()}
    data["photo"] = link(webp(photograph(photo), 78))
    Path(target).write_text(json.dumps(data, separators=(",", ":")), encoding="utf-8")
    for group in ("meadow", "animals"):
        print(group, {k: round(len(v) * 0.75 / 1000) for k, v in data.get(group, {}).items()}, "kB")
    print("photo", round(len(data["photo"]) * 0.75 / 1000), "kB, file", round(Path(target).stat().st_size / 1000), "kB")


if __name__ == "__main__":
    main(*sys.argv[1:5])
