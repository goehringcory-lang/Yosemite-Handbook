"""Build The Yosemite Handbook as one HTML file that needs no internet.

Usage:  npm install                      (once, fetches esbuild and three.js)
        python3 assemble.py OUTPUT.html

The page is template.html with five things put into it:
  name    the name and the line under it, from src/name.json
  fonts   two typefaces from ../fonts
  style   style.css for the pictures and tools, then page.css for the frame of the page and for paper
  data    every file named in DATA_KEYS, from ../data
  code    src/app.js and everything it imports, bundled by esbuild

Set YG_DATA or YG_FONTS to read the data or the fonts from another folder.
"""

import base64
import json
import os
import subprocess
import sys
from pathlib import Path

APP = Path(__file__).resolve().parent
DATA = Path(os.environ.get("YG_DATA", APP.parent / "data"))
FONTS = Path(os.environ.get("YG_FONTS", APP.parent / "fonts"))

DATA_KEYS = (
    "snow river climate air rockfall geo birds plants life fire people papers places grids "
    "extra lyell img names notes lines sat old lid green sp pics day hist thumb border us sky village west walls field fire2 climb trees"
).split() + ["fishfrog"] + ["mamm"]

DATA_KEYS.append("bearfood")
DATA_KEYS.append("ffphoto")
DATA_KEYS.append("render")
DATA_KEYS.append("parkmap")  # the front page, app/src/look/parkmap.js
DATA_KEYS.extend("lakeall rockclock rules springs squeeze veg37 vflood".split())  # maps of the park, app/src/observer/
DATA_KEYS.extend("domefire heat nightlights quakes rings smoke storms valley warm".split())  # government data, app/src/gov/
DATA_KEYS.extend("campers deer quiet sounds stands wall winters".split())  # government data, second set, app/src/gov/
DATA_KEYS.append("severity")  # how hard large fires burned, 1984 to 2023, app/src/gov/burns.js
DATA_KEYS.extend(["meadow", "meadowpics"])  # the Meadows page, app/src/meadow/
DATA_KEYS.append("inat")  # sightings on the species cards, app/src/field/sightings.js
DATA_KEYS.append("lives")  # portraits on the cards of people, app/src/lives/
DATA_KEYS.extend(["nps", "npsthumb"])  # photographs from the park archives, app/src/archive/
DATA_KEYS.append("styles")  # the climbers in “Styles of climbing”, app/src/climbing/styles.js
DATA_KEYS.append("bbs")  # the Breeding Bird Survey, app/src/roads/
DATA_KEYS.extend(["owlprey", "owlpics"])  # what the great gray owl eats, app/src/owlprey/
DATA_KEYS.extend(["weeds", "weedpics", "weedsock", "weedfield"])  # the weeds of 1998 and 1999, app/src/weeds/
DATA_KEYS.append("bridges")  # the page about stone bridges, app/src/bridges/
DATA_KEYS.append("tree")  # the tree of life, app/src/life/tree.js
DATA_KEYS.append("film")  # the film of how Yosemite formed, app/src/making/film.js

TYPEFACES = [
    ("National Park", "national-park-latin-wght-normal.woff2", "200 800"),
    ("Source Sans 3", "source-sans-3-latin-wght-normal.woff2", "200 900"),
]


def font_face(family, filename, weights):
    data = base64.b64encode((FONTS / filename).read_bytes()).decode()
    return (
        f"@font-face{{font-family:'{family}';font-weight:{weights};font-style:normal;font-display:swap;"
        f"src:url(data:font/woff2;base64,{data}) format('woff2')}}"
    )


def data_block(key):
    text = (DATA / f"d_{key}.json").read_text().replace("</", "<\\/")
    return f'<script type="application/json" id="d-{key}">{text}</script>\n'


def esbuild(*arguments):
    """Run esbuild in this folder and return what it wrote to standard output."""
    done = subprocess.run(
        ["npx", "esbuild", *arguments, "--minify", "--charset=utf8", "--log-level=warning"],
        cwd=APP,
        check=True,
        stdout=subprocess.PIPE,
        text=True,
    )
    return done.stdout


def style():
    return "".join(esbuild(name) for name in ("style.css", "page.css"))


def bundle():
    code = esbuild("src/app.js", "--bundle", "--format=iife", "--target=es2022")
    return code.replace("</script", "<\\/script")


def main(output):
    page = (APP / "template.html").read_text()
    for key, words in json.loads((APP / "src/name.json").read_text()).items():
        page = page.replace("{{" + key + "}}", words)
    page = page.replace("/*FONTS*/", "".join(font_face(*face) for face in TYPEFACES), 1)
    page = page.replace("/*STYLE*/", style(), 1)
    page = page.replace("/*DATA*/", "".join(data_block(key) for key in DATA_KEYS), 1)
    # The code goes in at the last marker, because the bundle or the data could hold the same characters.
    before, _, after = page.rpartition("/*APP*/")
    page = before + bundle() + after
    Path(output).write_text(page)
    print(f"{output}: {len(page) / 1e6:.2f} million characters")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
