"""Put photographs into d_climb.json.

Usage: python3 make_data.py d_climb.json PHOTODIR [CODEDIR]
PHOTODIR holds the pictures and credits.json, a list with one entry for each picture:
  id, file       a name for the page ("cl_...") and the picture file
  t, a, d        title, photographer, date
  holder, page   where it is from, and the address of its page there
  lic, licUrl    name of the license and its address ("" for the public domain)
  alt, cap       what it shows, and a caption in our words
  g              the group it stands in, in the list of photographs
  kb, px         how many kilobytes it may take in the page at most, and its longest side in pixels
  crop           if only a part is shown: left, top, right and bottom as parts of 1
  at             the point that stays in sight when only a part of the picture fits, as parts of 1
  card           true for a picture on a story card, which needs a small picture for the strip as well
Only public domain, CC0, CC BY and CC BY-SA pictures are accepted. The data file is rewritten, and so is
photo_credits.md beside PHOTODIR, the list of all the credits.
With CODEDIR (the folder of the climbing page) it also checks that every picture the page asks for is there.
"""

import base64
import io
import json
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

ALLOWED = re.compile(r"^(public domain|cc0|cc by(-sa)? \d(\.\d)?( [a-z]{2})?)$", re.I)
NEEDED = "id file t a holder page lic alt cap g kb px at".split()
LOWEST, HIGHEST = 24, 72  # quality: below 24 the grain of the rock turns to blocks


def webp(im, quality):
    out = io.BytesIO()
    im.save(out, "WEBP", quality=quality, method=6)
    return "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode()


def small_enough(im, kilobytes):
    """The best quality that fits into this many kilobytes. The lowest one is taken even if it does not fit."""
    low, high = LOWEST, HIGHEST
    best = webp(im, low)
    while low < high:
        middle = (low + high + 1) // 2
        text = webp(im, middle)
        if len(text) <= kilobytes * 1024:
            low, best = middle, text
        else:
            high = middle - 1
    return best, low


def picture(job):
    q, folder = job
    im = ImageOps.exif_transpose(Image.open(folder / q["file"])).convert("RGB")
    if "crop" in q:
        im = im.crop([round(part * side) for part, side in zip(q["crop"], im.size * 2)])
    im.thumbnail((q["px"], q["px"]), Image.LANCZOS)
    address, quality = small_enough(im, q["kb"])
    # the story viewer prints title, maker, date and this line
    credit = q["holder"] + (f", {q['lic']}" if q["lic"].lower().startswith("cc") else "")
    entry = {
        "u": address,
        "w": im.width,
        "h": im.height,
        "t": q["t"],
        "a": q["a"],
        "d": q.get("d", ""),
        "s": credit + (", part of the picture" if "crop" in q else ""),
        "page": q["page"],
        "lic": q["lic"],
        "licUrl": q.get("licUrl", ""),
        "from": q["holder"],
        "alt": q["alt"],
        "cap": q["cap"],
        "g": q["g"],
        "at": " ".join(f"{part:.0%}" for part in q["at"]),
    }
    thumb = webp(ImageOps.fit(im, (192, 124), Image.LANCZOS, centering=q["at"]), 38) if q.get("card") else None
    return q["id"], entry, thumb, quality


def credits_table(credits):
    """All the credits as a page to read, by group."""
    lines = [
        f"# Photo credits ({len(credits)})",
        "",
        "Written by `make_data.py` from `photos/credits.json`. All the pictures were made smaller for the handbook.",
    ]
    group = None
    for q in credits:
        if q["g"] != group:
            group = q["g"]
            count = sum(o["g"] == group for o in credits)
            lines += ["", f"## {group} ({count})", "", "| Picture | Original title | By | Date | License | From |"]
            lines += ["|---|---|---|---|---|---|"]
        part = " (part of the original)" if "crop" in q else ""
        name = f"[{q['lic']}]({q['licUrl']})" if q.get("licUrl") else q["lic"]
        cells = [q["cap"] + part, q["t"], q["a"], q.get("d", ""), name, f"[{q['holder']}]({q['page']})"]
        lines.append("| " + " | ".join(cell.replace("|", "/") for cell in cells) + " |")
    return "\n".join(lines) + "\n"


def main(data, folder, code=None):
    data, folder = Path(data), Path(folder)
    credits = json.loads((folder / "credits.json").read_text())
    for q in credits:
        if not ALLOWED.match(q["lic"]):
            raise SystemExit(f"{q['id']}: the license {q['lic']!r} is not one the handbook may use")
        missing = [need for need in NEEDED if not q.get(need)]
        if missing:
            raise SystemExit(f"{q['id']}: no {', '.join(missing)}")
    d = json.loads(data.read_text())
    photos, thumbs = {}, {}
    with ProcessPoolExecutor() as pool:
        for key, entry, thumb, quality in pool.map(picture, [(q, folder) for q in credits]):
            photos[key] = entry
            if thumb:
                thumbs["pics." + key] = thumb
            print(f"{key:18} {entry['w']:5} x {entry['h']:<5} quality {quality}  {len(entry['u']) // 1024:3} KB")
    d["photos"], d["thumbs"] = photos, thumbs
    data.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    (folder.resolve().parent / "photo_credits.md").write_text(credits_table(credits))
    print(f"{data}: {len(photos)} photographs, {data.stat().st_size / 1e6:.2f} million bytes")
    if code:
        asked = set()
        for file in Path(code).glob("*.js"):
            asked |= set(re.findall(r"'(cl_\w+)'", file.read_text()))
        if asked - set(photos):
            raise SystemExit(f"the page asks for pictures that are not here: {', '.join(sorted(asked - set(photos)))}")


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4):
        sys.exit(__doc__)
    main(*sys.argv[1:])
