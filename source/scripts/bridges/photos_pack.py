"""The photographs of the page: cut out of the film, turned upright, toned, and made small.

    python photos_pack.py PHOTOS ARCHIVE OUT [NAME ...]

PHOTOS holds pictures of the Historic American Engineering Record as they come from the Library of Congress, for example
ca1642_photo_218129.jpg. ARCHIVE holds pictures of the park archives as they come from NPGallery, named by their ids.
photos.json names every photograph:
   file      its name in PHOTOS, or the first letters of its id in ARCHIVE
   crop      the part to show: left, top, right, bottom, as parts of the picture
   turn      degrees to turn it first, against the clock
   wide      width of the result in pixels (700)
   tone      brightness of the middle grays for a black and white picture: smaller than 1 is lighter (1); 0 leaves it alone
   dark      the share of the picture, in percent, that becomes black (0.5): more for a hazy negative
   calm      how much of the grain of the film is taken away (5); 0 leaves it alone
   quality   of the WebP file (41)
   pair      in place of all these: the photograph of this bridge that overlays.py makes is used, and nothing is written
   small     where the small picture is cut out: 0 at the left or top, 1 at the right or bottom ([0.5, 0.5])
   a, d, s   for the album: who took the photograph, when, and who holds it
   by, when  for the other pictures: who took the photograph, and when;  cap  the words below it
   alt       what the photograph shows, for people who cannot see it
   page      its page in the archive;  item  its number at the Library of Congress
Names that begin with a_ belong to the album; for them the script writes a small picture for the strip, too.
Writes OUT/photo_NAME.webp and OUT/thumb_NAME.webp.
"""

import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

PHOTOS, ARCHIVE, OUT = map(Path, sys.argv[1:4])
WANT = json.loads((Path(__file__).parent / "photos.json").read_text())
only = sys.argv[4:]


def find(name):
    f = PHOTOS / f"{name}.jpg"
    return f if f.exists() else next(ARCHIVE.glob(name + "*.jpg"))


def toned(picture, middle, dark):
    """black at the darkest parts, white at the brightest, and lighter or darker middle grays"""
    g = np.asarray(picture.convert("L"))
    lo, hi = np.percentile(g[::4, ::4], [dark, 99.6])
    table = np.clip((np.arange(256) - lo) / (hi - lo), 0, 1) ** middle * 255
    return Image.fromarray(table.astype(np.uint8)[g])


def calmer(picture, much):
    """less grain, which takes up room in the file but shows nothing"""
    p = np.asarray(picture)
    if p.ndim == 2:
        return Image.fromarray(cv2.fastNlMeansDenoising(p, None, much, 5, 15))
    return Image.fromarray(cv2.fastNlMeansDenoisingColored(p, None, much, much, 5, 15))


total = 0
for name, q in WANT.items():
    if "pair" in q or only and name not in only:
        continue
    picture = Image.open(find(q["file"])).convert("RGB")
    if q.get("turn"):
        picture = picture.rotate(q["turn"], Image.BICUBIC, expand=False)
    w, h = picture.size
    x0, y0, x1, y1 = q["crop"]
    picture = picture.crop((round(x0 * w), round(y0 * h), round(x1 * w), round(y1 * h)))
    wide = min(q.get("wide", 700), picture.width)
    picture = picture.resize((wide, round(wide * picture.height / picture.width)), Image.LANCZOS)
    if q.get("tone", 1):
        picture = toned(picture, q.get("tone", 1), q.get("dark", 0.5))
    if q.get("calm", 5):
        picture = calmer(picture, q.get("calm", 5))
    path = OUT / f"photo_{name}.webp"
    picture.save(path, quality=q.get("quality", 41), method=6)
    total += path.stat().st_size
    if name.startswith("a_"):
        w, h = picture.size
        cut = min(w, h * 192 / 124)
        left, top = q.get("small", [0.5, 0.5])
        left, top = round(left * (w - cut)), round(top * (h - cut * 124 / 192))
        small = picture.crop((left, top, round(left + cut), round(top + cut * 124 / 192))).resize((192, 124), Image.LANCZOS)
        small.save(OUT / f"thumb_{name}.webp", quality=46, method=6)
        total += (OUT / f"thumb_{name}.webp").stat().st_size
    print(name, picture.size, path.stat().st_size // 1024, "KB")
print(total // 1024, "KB together")
