"""Put the fish and frogs map into a copy of working_files_v3.

  python3 apply.py /path/to/working_files_v3

It copies fishfrog.js and d_fishfrog.json (and ../mammal_map/picker.js, only if the sources have none yet) and makes
small edits in assemble.py, app.js, chapters.js, facts/life.js and about.js. The new scene keeps the name 'lakes', so
it takes the place of the old picture of random dots, whose code is then taken out of stages.js. All edits are prepared
first: if one of the needed ones does not find its place, the script says which and changes nothing. A second run
changes nothing but refreshes the two files.
"""

import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent

SCENE = """      {
        k: 'lakes',
        t: 'Who lives in which water',
        b: ['29', 'frogs, toads, salamanders, fish and a turtle'],
        p: 'Pick an animal to see its water. Trout and other common animals get dots where people have recorded them. Protected animals show only as heights and habitat, with no sites. Waterfalls had kept fish out of the high lakes until people stocked more than 33 million. Trout eat tadpoles, and tadpoles up here need several summers to grow up.',
      },
"""

SOURCES = """      ['Evans & Wallis 1949: Fishes of Yosemite National Park', 'https://www.yosemite.ca.us/library/fishes/fishes.pdf'],
      ['GBIF: public records of Yosemite’s amphibians and fish, retrieved December 2026', 'https://www.gbif.org/'],
      ['USGS: National Hydrography Dataset', 'https://www.usgs.gov/national-hydrography/national-hydrography-dataset'],
"""

CREDIT = (
    "      'Fish and frog map: water from the USGS National Hydrography Dataset. Common animals and trout are records "
    "shared through GBIF, counted in squares of 1 km, many licensed for noncommercial use. No site of a protected "
    "frog, toad or turtle is shown or stored.',\n"
)


def stop(name, what):
    sys.exit(f"{name}: could not find {what}. Nothing was changed.")


def assemble(text):
    """The data file goes into the page."""
    if '"fishfrog"' in text:
        return text
    text, n = re.subn(r"(DATA_KEYS = \([^)]*\)\.split\(\))", r'\1 + ["fishfrog"]', text)
    return text if n == 1 else stop("assemble.py", "DATA_KEYS")


def app_js(text):
    """The scene is registered, last, so that it takes the place of the old 'lakes' picture."""
    if "WATER_SCENES" in text:
        return text
    text, n = re.subn(
        r"^(import \{ kit \} from './kit\.js';)$",
        r"\1\nimport { WATER_SCENES } from './fishfrog.js';",
        text,
        flags=re.M,
    )
    if n != 1:
        stop("app.js", "the import of kit.js")
    text, n = re.subn(r"(Object\.assign\(\s*ST,[^)]*?),?\n\);", r"\1,\n  WATER_SCENES,\n);", text)
    return text if n == 1 else stop("app.js", "Object.assign(ST, ...)")


def chapters(text):
    """The words beside the map, and where its facts come from."""
    start = text.find("      {\n        k: 'lakes',")
    end = text.find("      {\n        k: 'frogs',", start)
    if not 0 <= start < end:
        stop("chapters.js", "the scenes lakes and frogs")
    text = text[:start] + SCENE + text[end:]
    a = text.find("id: 'water',")
    s = text.find("src: [\n", a)
    if a < 0 or s < 0:
        stop("chapters.js", "the sources of the water chapter")
    s += len("src: [\n")
    if "USGS: National Hydrography Dataset" in text[s : text.index("    ],\n", s)]:
        return text
    return text[:s] + SOURCES + text[s:]


def life(text):
    """The title beside the picture on the Frogs and fish page."""
    old = "'Trout and frogs in 2,655 lakes',"
    if old not in text:
        if "'The map: who lives in which water'," not in text:
            print("facts/life.js: the old title of the first picture is not there; set the new one by hand")
        return text
    return text.replace(old, "'The map: who lives in which water',")


def about(text):
    """Credit on the About page."""
    if "'Fish and frog map: " in text:
        return text
    at = text.find("      'Birds: National Park Service")
    return text[:at] + CREDIT + text[at:] if at >= 0 else stop("about.js", "the line about bird counts")


def stages(text):
    """The old picture of random dots is not used any more."""
    start = text.find("  lakes() {\n")
    end = text.find("  frogs() {\n", start)
    if 0 <= start < end and "Dots are placed at random" in text[start:end]:
        return text[:start] + text[end:]
    return text


def main(root):
    root = Path(root)
    app, src = root / "app", root / "app" / "src"
    jobs = [
        (app / "assemble.py", assemble),
        (src / "app.js", app_js),
        (src / "chapters.js", chapters),
        (src / "facts" / "life.js", life),
        (src / "about.js", about),
        (src / "stages.js", stages),
    ]
    ready = [(path, path.read_text(), change) for path, change in jobs]
    ready = [(path, old, change(old)) for path, old, change in ready]  # stops here if anything is missing
    for path, old, new in ready:
        if new != old:
            path.write_text(new)
    shutil.copyfile(HERE / "fishfrog.js", src / "fishfrog.js")
    shutil.copyfile(HERE / "d_fishfrog.json", root / "data" / "d_fishfrog.json")
    if not (src / "picker.js").exists():  # the mammal map brings it; this is for a copy without that map
        shutil.copyfile(HERE.parent / "mammal_map" / "picker.js", src / "picker.js")
    print("done. Build the page with:  cd app && python3 assemble.py ../../The_Yosemite_Handbook.html")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
