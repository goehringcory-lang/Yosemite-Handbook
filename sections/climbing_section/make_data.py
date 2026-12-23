"""Put photographs into d_climb.json.

Usage: python3 make_data.py d_climb.json PHOTODIR
PHOTODIR holds the pictures and credits.json, a list with one entry for each picture:
  {"id": "cl_...", "file": "name.jpg", "t": title, "a": photographer, "d": date, "holder": where it is from,
   "page": address of its source page, "lic": license name, "licUrl": address of the license or "", "alt": what it shows,
   "cap": a caption in our words, shown in the photograph list (the title then moves to the credit)}
Only public domain, CC0, CC BY and CC BY-SA pictures are accepted. The data file is rewritten.
"""

import base64
import io
import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ALLOWED = re.compile(r"^(public domain|cc0|cc by(-sa)? \d(\.\d)?)", re.I)
# the pictures the story cards ask for, so that a mistyped id is noticed
KNOWN = """cl_anderson cl_dutcher cl_hd_northwest cl_robbins cl_harding cl_nose_1958 cl_frost_salathe cl_frost_spire
cl_frost_team cl_frost_robbins cl_nuts cl_rack cl_hill cl_honnold cl_camp4 cl_portaledge cl_lights""".split()


def uri(im, quality):
    out = io.BytesIO()
    im.save(out, "WEBP", quality=quality, method=6)
    return "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode()


def main(data, folder):
    data, folder = Path(data), Path(folder)
    d = json.loads(data.read_text())
    photos, thumbs = {}, {}
    for q in json.loads((folder / "credits.json").read_text()):
        key, lic = q["id"], q["lic"]
        if not ALLOWED.match(lic):
            raise SystemExit(f"{key}: the license {lic!r} is not one the handbook may use")
        for need in ("t", "a", "holder", "page"):
            if not q.get(need):
                raise SystemExit(f"{key}: no {need}")
        im = ImageOps.exif_transpose(Image.open(folder / q["file"])).convert("RGB")
        im.thumbnail((1200, 1200), Image.LANCZOS)
        by_license = lic.lower().startswith("cc by")
        photos[key] = {
            "u": uri(im, 70),
            "w": im.width,
            "h": im.height,
            "t": q["t"],
            "a": q["a"],
            "d": q.get("d", ""),
            # the story viewer prints title, maker, date and this line
            "s": f"{q['holder']}, {lic}" if by_license else q["holder"],
            "page": q["page"],
            "lic": lic,
            "licUrl": q.get("licUrl", ""),
            "from": q["holder"],
            "alt": q.get("alt", q["t"]),
            "cap": q.get("cap", ""),
        }
        thumbs["pics." + key] = uri(ImageOps.fit(im, (192, 124), Image.LANCZOS), 60)
        if key not in KNOWN:
            print(f"note: {key} shows in the photograph list only; no story card asks for it")
    d["photos"], d["thumbs"] = photos, thumbs
    data.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
    print(f"{data}: {len(photos)} photographs, {data.stat().st_size / 1e6:.1f} million bytes")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
