"""Put the mammal map into a copy of working_files_v3.

  python3 add_to_handbook.py /path/to/working_files_v3

It copies three files (scenes.js, picker.js, d_mamm.json) and makes small edits in assemble.py, app.js,
chapters.js, about.js and facts/life.js. All edits are prepared first: if one of them does not find its place, the script
says which and changes nothing. Running it a second time changes nothing but refreshes the three files.
"""

import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent

SCENE = """      {
        k: 'mammap',
        t: 'Every mammal, on the map',
        b: ['87 mammals', 'on one map, counting three that are gone'],
        p: 'Pick an animal. The dots are where people have recorded it, and the color paints every place at the heights where it lives. Protected animals get no dots. Seven animals can also be switched back to the survey of 1914 to 1920, to see what changed.',
      },
"""

SOURCES = """      ['GBIF: public records of Yosemite’s mammals, retrieved December 2026', 'https://www.gbif.org/'],
      ['Moritz and others 2011: the small mammal resurvey, final report', 'https://irma.nps.gov/DataStore/Reference/Profile/2169758'],
      ['California Fish and Wildlife: wildlife habitat relationships, species accounts', 'https://wildlife.ca.gov/Data/CWHR'],
      ['Rainey and others 2009: Yosemite bat survey', 'https://www.nps.gov/yose/learn/nature/upload/bats-usgs-2009.pdf'],
      ['NPS: Bats', 'https://www.nps.gov/yose/learn/nature/bats.htm'],
"""

CREDIT = (
    "      'Mammal map: museum specimens and photo sightings shared through GBIF, counted in squares of 1 km. "
    "Many are licensed for noncommercial use. Heights come from those records, Grinnell and Storer, the resurveys, "
    "park studies and California Fish and Wildlife.',\n"
)


def stop(name, what):
    sys.exit(f"{name}: could not find {what}. Nothing was changed.")


def assemble(text):
    """The data file goes into the page."""
    if '"mamm"' in text:
        return text
    text, n = re.subn(r"(DATA_KEYS = \([^)]*\)\.split\(\))", r'\1 + ["mamm"]', text)
    return text if n == 1 else stop("assemble.py", "DATA_KEYS")


def app_js(text):
    """The scene is registered."""
    if "MAMMAL_SCENES" in text:
        return text
    text, n = re.subn(
        r"^(import \{ kit \} from './kit\.js';)$",
        r"\1\nimport { MAMMAL_SCENES } from './mammals/scenes.js';",
        text,
        flags=re.M,
    )
    if n != 1:
        stop("app.js", "the import of kit.js")
    text, n = re.subn(r"(Object\.assign\(\s*ST,[^)]*?)\n\);", r"\1\n  MAMMAL_SCENES,\n);", text)
    return text if n == 1 else stop("app.js", "Object.assign(ST, ...)")


def chapters(text):
    """The Mammals page shows the new map in place of the seven-animal one."""
    if "k: 'mammap'" in text:
        return text
    start = text.find("      {\n        k: 'mamband',")
    end = text.find("      {\n        k: 'mamcount',")
    if not 0 <= start < end:
        stop("chapters.js", "the scenes mamband and mamcount")
    text = text[:start] + SCENE + text[end:]
    a = text.find("id: 'mammals',")
    s = text.find("src: [\n", a)
    if a < 0 or s < 0:
        stop("chapters.js", "the sources of the mammals chapter")
    s += len("src: [\n")
    e = text.index("\n    ],\n", s)  # the end of the whole list, not of one entry
    own = text[s:e].replace(
        "'https://www.yosemite.ca.us/library/animal_life/'",  # this old link answers "not found"
        "'https://npshistory.com/publications/yose/grinnell-storer/contents.htm'",
    )
    return text[:s] + SOURCES + own + text[e:]


def life(text):
    """The title beside the picture on the Mammals page."""
    old = "'Then and now, animal by animal',"
    if "'Every mammal, on the map'," in text:
        return text
    if old not in text:
        print("facts/life.js: the old title of the first picture is not there; set the new one by hand")
    return text.replace(old, "'Every mammal, on the map',")


def about(text):
    """Credit on the About page."""
    if "'Mammal map: " in text:
        return text
    at = text.find("      'Birds: National Park Service")
    return text[:at] + CREDIT + text[at:] if at >= 0 else stop("about.js", "the line about bird counts")


def main(root):
    root = Path(root)
    app, src = root / "app", root / "app" / "src"
    jobs = [(app / "assemble.py", assemble), (src / "app.js", app_js), (src / "chapters.js", chapters), (src / "about.js", about), (src / "facts" / "life.js", life)]
    ready = [(path, change(path.read_text())) for path, change in jobs]  # stops here if anything is missing
    for path, text in ready:
        path.write_text(text)
    (src / "mammals").mkdir(exist_ok=True)
    shutil.copyfile(HERE / "scenes.js", src / "mammals" / "scenes.js")
    shutil.copyfile(HERE / "picker.js", src / "picker.js")
    shutil.copyfile(HERE / "d_mamm.json", root / "data" / "d_mamm.json")
    print("done. Build the page with:  cd app && python3 assemble.py ../The_Yosemite_Handbook.html")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
