"""Put the portraits for the climber cards into d_climb.json, under "faces".

Usage: python3 make_faces.py d_climb.json FACESDIR [CLIMBERS.JS]
FACESDIR holds the pictures and faces.json, a list with one entry for each portrait:
  n, file        name on the card (climbers.js) and the picture file
  t, a, d        what the picture shows, photographer, date
  s, l           where it is from, and the address of its page there
  r, ru          name of the license and its address ("" for the public domain)
  alt            what it shows, for people who can't see it
  crop           if only a part is shown: left, top, right and bottom as parts of 1
  at             the point that stays in sight on the front of the card, as parts of 1
  kb, px         how many kilobytes it may take at most, and its longest side in pixels
  beside         a second portrait to the right of the first: file, crop, and r, the name of its license
  note           a sentence before the credit, for example the credit of the second portrait
Only public domain, CC0, CC BY and CC BY-SA pictures are accepted. The list of the credits is written to
face_credits.md beside FACESDIR. With CLIMBERS.JS it also checks that there is a card for each portrait.
"""

import io
import json
import re
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageCms, ImageOps

from make_data import ALLOWED, small_enough

NEEDED = "n file t a s l r alt at kb px".split()


def slug(name):
    """The name as it stands in the address of the card: the same rule as slug() in app/src/field/cards.js."""
    plain = "".join(c for c in unicodedata.normalize("NFD", name.lower()) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", plain).strip("-")


def cropped(q, folder):
    im = ImageOps.exif_transpose(Image.open(folder / q["file"]))
    profile = im.info.get("icc_profile")
    im = im.convert("RGB")
    if profile:  # to the colors of the web
        im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(profile)), ImageCms.createProfile("sRGB"))
    if "crop" in q:
        im = im.crop([round(part * side) for part, side in zip(q["crop"], im.size * 2)])
    return im


def side_by_side(left, right):
    """Both at the height of the lower one, with a thin white line between them."""
    height = min(left.height, right.height)
    left, right = (im.resize((round(im.width * height / im.height), height), Image.LANCZOS) for im in (left, right))
    line = max(2, height // 90)
    both = Image.new("RGB", (left.width + line + right.width, height), "white")
    both.paste(left, (0, 0))
    both.paste(right, (left.width + line, 0))
    return both


def portrait(q, folder):
    im = cropped(q, folder)
    if "beside" in q:
        im = side_by_side(im, cropped(q["beside"], folder))
    im.thumbnail((q["px"], q["px"]), Image.LANCZOS)
    address, quality = small_enough(im, q["kb"])
    print(f"{q['n']:28} {im.width:5} x {im.height:<5} quality {quality}  {len(address) // 1024:3} KB")
    entry = {key: q.get(key, "") for key in ("t", "a", "d", "s", "r", "ru", "l", "alt")}
    if "crop" in q:
        entry["s"] += ", part of the picture"
    if "note" in q:
        entry["note"] = q["note"]
    return {"u": address, "at": " ".join(f"{part:.0%}" for part in q["at"]), **entry}


def main(data, folder, code=None):
    data, folder = Path(data), Path(folder)
    faces = json.loads((folder / "faces.json").read_text())
    for q in faces:
        missing = [need for need in NEEDED if not q.get(need)]
        if missing:
            raise SystemExit(f"{q.get('n')}: no {', '.join(missing)}")
        for license_ in [q["r"], *([q["beside"]["r"]] if "beside" in q else [])]:
            if not ALLOWED.match(license_):
                raise SystemExit(f"{q['n']}: the license {license_!r} is not one the handbook may use")
        if code and f"n: '{q['n']}'" not in Path(code).read_text():
            raise SystemExit(f"{q['n']}: there is no card with this name")
    d = json.loads(data.read_text())
    d["faces"] = {slug(q["n"]): portrait(q, folder) for q in faces}
    data.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    lines = [f"# Portraits on the climber cards ({len(faces)})", "", "Written by `make_faces.py` from `faces/faces.json`.", ""]
    lines += ["| Card | Picture | By | Date | License | From |", "|---|---|---|---|---|---|"]
    for q in faces:
        name = f"[{q['r']}]({q['ru']})" if q.get("ru") else q["r"]
        maker = f"{q['a']}. {q['note']}" if "note" in q else q["a"]
        lines.append(f"| {q['n']} | {q['t']} | {maker} | {q.get('d', '')} | {name} | [{q['s']}]({q['l']}) |")
    (folder.resolve().parent / "face_credits.md").write_text("\n".join(lines) + "\n")
    print(f"{data}: {len(faces)} portraits, {data.stat().st_size / 1e6:.2f} million bytes")


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4):
        sys.exit(__doc__)
    main(*sys.argv[1:])
