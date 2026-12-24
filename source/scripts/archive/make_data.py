"""Make the pictures and card lists of the photo archive.

  python3 make_data.py CHOSEN_FOLDER ROWS.json OUTPUT_FOLDER

Reads   CHOSEN_FOLDER/<id>.jpg   the photographs as they came from the National Park Service (1,000 pixels)
        ROWS.json                one entry for each photograph, with the number that captions and crops use
        captions_1..3.txt        number|date|title|words, in groups that start with "# subject"
        crops.py                 what to cut away around a picture: mounts, album pages, film borders
        subjects.json            names and words of the subjects
Writes  d_nps.json               {key: {u, w, h, y, a, d, s, page}}
        d_npsthumb.json          {key: small picture for the strip of an album}
        photos.js                the card lists for app/src/archive/

Needs pillow, numpy and opencv-python-headless. No picture is changed apart from the crop, a turn, its size, and light noise removal.
"""

import base64
import hashlib
import io
import json
import re
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import cv2  # noqa: E402
import numpy as np  # noqa: E402
from crops import CROP  # noqa: E402
from PIL import Image  # noqa: E402

SIDE, QUALITY, NOISE = 720, 33, 28
STRIP = (192, 124)
CHOSEN, ROWS, OUT = (Path(a) for a in sys.argv[1:4])
BY_NUMBER = {r["n"]: r for r in json.loads(ROWS.read_text())}

MAKERS = {
    "RHA": "Ralph H. Anderson",
    "Ralph Anderson": "Ralph H. Anderson",
    "Ralph H. Anderson (BPR)": "Ralph H. Anderson",
    "Ralph H. Anderson & Jim Vargo": "Ralph H. Anderson and Jim Vargo",
    "McCrary": "Paul F. McCrary",
    "Charles A Harwell": "Charles A. Harwell",
    "Joseph Dixon": "Joseph S. Dixon",
    "Francis P. Farquahar": "Francis P. Farquhar",
    "Carl Parcher Russell": "Carl P. Russell",
    "J.V. Lloyd": "James V. Lloyd",
    "J. T. Boysen": "Julius Theodore Boysen",
    "Norm A Bishop and R.D. Barbee": "Norman A. Bishop and R. D. Barbee",
    "Arthur Henry Patterson of Stockton": "Arthur Henry Patterson",
    "Henry William Bradley & William Rulofson": "Bradley & Rulofson",
    "NPS staff": "National Park Service staff",
    "NPS Photographer": "National Park Service staff",
    "NPS History Collection": "",
    "Yosemite National Park": "",
    "Yosemite National Park, YOSE 51722": "",
}
POSSIBLY = {860: "Possibly Arthur C. Pillsbury", 113: "Possibly Joseph Nisbet LeConte"}
# The archive names a park photographer of later years for these two, who probably copied an older print
COPIED = {366, 474}
# How far down, in percent, the part of a picture lies that a small tile has to show. Others: 18 if upright, 38 if not
FOCUS = {
    k: int(v)
    for k, v in (
        pair.split(":")
        for pair in """rl14165:100 rl14173:80 w94e476:45 rl14120:90 rl14387:0 rl01606:95 rl13683:100 w726005:85 rl18970:95
        rl05908:95 rl09459:100 rl17237:100 wffa0eb:0 w6f794a:0 rl02861:60 rl06285:95 rl03825:80 rl06264:100 rl03722:100
        rl01293:70 rl07385:35 rl04050:100 rl04048:78 rl00671:70 rl13346:60 rl02553:75 rl13936:50 rl00696:60 rl17244:60
        rl02623:80 rl09311:40 rl12729:90 rl02639:85 rl07814:60 rl12548:10 rl07698:60 rl06988:35 rl12638:70 rl16144:60
        rl00925:50 rl19853:65 w065006:80 rl02043:90 rl12873:45 rl01692:70 x625:40 rl15590:60 rl01869:60 we2632e:10""".split()
    )
}


def captions():
    subject = None
    for i in (1, 2, 3):
        for line in (HERE / f"captions_{i}.txt").read_text().splitlines():
            if line.startswith("#"):
                subject = line[2:]
            elif line:
                n, when, title, words = line.split("|")
                yield subject, int(n), when, title, words


def negative(row):
    return re.split(r"[, ]", row["negative_number"].strip())[0]


def key(row):
    code = re.sub(r"[^a-z0-9]", "", negative(row).lower())
    return code or "w" + hashlib.md5((row["page_url"] + row["title"] + row["id"]).encode()).hexdigest()[:6]


def maker(n, row):
    if n in POSSIBLY:
        return POSSIBLY[n]
    if n in COPIED:
        return "Unknown photographer"
    name = row["photographer"].strip().strip(";")
    if name in ("Unknown", "N/A", ""):
        return "Unknown photographer" if negative(row) else ""
    return MAKERS.get(name, name)


def focus(k, w, h):
    return FOCUS.get(k, 18 if h > w * 1.02 else 38)


def webp(picture, quality):
    out = io.BytesIO()
    Image.fromarray(picture[:, :, ::-1]).save(out, "WEBP", quality=quality, method=6)
    return "data:image/webp;base64," + base64.b64encode(out.getvalue()).decode()


def pictures(n):
    row = BY_NUMBER[n]
    im = cv2.imread(str(CHOSEN / f"{row['id']}.jpg"))
    turns = int(row["rotate_clockwise"] or 0) // 90 % 4
    if turns:
        im = np.rot90(im, -turns).copy()
    h, w = im.shape[:2]
    if n in CROP:
        left, top, right, bottom = CROP[n]
        im = im[round(h * top / 100) : round(h * bottom / 100), round(w * left / 100) : round(w * right / 100)]
    h, w = im.shape[:2]
    scale = min(1, SIDE / max(h, w))
    if scale < 1:
        im = cv2.resize(im, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA)
    h, w = im.shape[:2]
    large = webp(cv2.bilateralFilter(im, 5, NOISE, 1.6), QUALITY)
    sw, sh = STRIP
    f = max(sw / w, sh / h)
    im = cv2.resize(im, (max(sw, round(w * f)), max(sh, round(h * f))), interpolation=cv2.INTER_AREA)
    y = round((im.shape[0] - sh) * focus(key(row), w, h) / 100)
    x = (im.shape[1] - sw) // 2
    return w, h, large, webp(im[y : y + sh, x : x + sw], 55)


def quoted(text):
    if '"' in text or "'" in text or "`" in text or "—" in text:
        sys.exit(f"plain quotes or a dash in: {text}")
    return f"'{text}'"


def main():
    cards = list(captions())
    if len({n for _, n, *_ in cards}) != len(cards):
        sys.exit("a photograph is used twice")
    with ProcessPoolExecutor(4) as pool:
        made = list(pool.map(pictures, [n for _, n, *_ in cards], chunksize=8))
    large, small, lists = {}, {}, {}
    for (subject, n, when, title, words), (w, h, u, strip) in zip(cards, made):
        row = BY_NUMBER[n]
        k = key(row)
        if k in large:
            sys.exit(f"two photographs with the key {k}")
        code = negative(row)
        holder = "National Park Service, Yosemite National Park Archives" + (f", {code}" if code else "")
        large[k] = {
            "u": u,
            "w": w,
            "h": h,
            "y": focus(k, w, h),
            "a": maker(n, row),
            "d": when or "undated",
            "s": holder if code else "National Park Service",
            "page": row["page_url"],
        }
        small[k] = strip
        lists.setdefault(subject, []).append((k, when, title, words))
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "d_nps.json").write_text(json.dumps(large, ensure_ascii=False, separators=(",", ":")))
    (OUT / "d_npsthumb.json").write_text(json.dumps(small, separators=(",", ":")))

    js = [
        "// Photographs from the archives and web pages of the National Park Service, by subject. Made by scripts/archive/make_data.py:",
        "// change the words in the files beside that script, not here.",
        "// page: the subject page that shows these pictures too, with t, b and p, the words around its last picture.",
        "// list: [key in d_nps.json, date, title, words]",
        "export const SUBJECTS = [",
    ]
    for s in json.loads((HERE / "subjects.json").read_text()):
        L = lists.pop(s["id"])
        js.append("  {")
        for k in ("id", "nav", "page", "lede", "t", "b", "p"):
            v = s.get(k)
            if v:
                v = [quoted(q.replace("{n}", str(len(L)))) for q in ([v] if isinstance(v, str) else v)]
                js.append(f"    {k}: " + (v[0] if k != "b" else "[" + ", ".join(v) + "]") + ",")
        js.append("    list: [")
        js.extend("      [" + ", ".join(quoted(q) for q in card) + "]," for card in L)
        js.extend(["    ],", "  },"])
    if lists:
        sys.exit(f"no words for {list(lists)}")
    js.append("];\n")
    (OUT / "photos.js").write_text("\n".join(js))
    size = sum(len(e["u"]) for e in large.values()) / 1e6, sum(map(len, small.values())) / 1e6
    print(f"{len(large)} photographs, {size[0]:.1f} MB and {size[1]:.1f} MB for the strips")


if __name__ == "__main__":
    main()
