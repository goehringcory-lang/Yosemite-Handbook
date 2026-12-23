"""Put the new climbing page into the handbook's source.

Usage: python3 wire.py APPDIR
The folder "climbing" must already be in APPDIR/src, and d_climb.json in the data folder.
It stops with a message when a line it looks for is not there. Running it twice does no harm.
"""

import re
import sys
from pathlib import Path

app = Path(sys.argv[1])
src = app / "src"


def edit(path, old, new):
    text = path.read_text()
    if new in text:
        return
    if text.count(old) != 1:
        raise SystemExit(f"{path.name}: expected one of {old!r}, found {text.count(old)}")
    path.write_text(text.replace(old, new))


# the page: the old object goes, the new one is passed on from its own folder
p = src / "newpages.js"
t = p.read_text()
if "export const CLIMBING" in t:
    a = t.index("export const CLIMBING = {")
    b = t.index("\n};\n", a) + 4
    p.write_text(t[:a] + "export { CLIMBING } from './climbing/page.js';\n" + t[b:])

# the pictures
edit(src / "app.js", "import { sheet, factSheet } from './print.js';\n",
     "import { sheet, factSheet } from './print.js';\nimport { CLIMB_SCENES } from './climbing/scenes.js';\n")
edit(src / "app.js", "  COUNT_SCENES,\n", "  COUNT_SCENES,\n  CLIMB_SCENES,\n")

# the facts and tips
edit(src / "facts/index.js", "import { sourceOf } from './sources.js';\n",
     "import { sourceOf } from './sources.js';\nimport { CLIMBING_FACTS } from '../climbing/facts.js';\n")
edit(src / "facts/index.js", "  ...HUMAN,\n", "  ...HUMAN,\n  climbing: CLIMBING_FACTS,\n")

# the long introduction (the Overview of the page); it goes last so that nothing wins over it
p = src / "facts/intros.js"
if not p.exists():
    print("no facts/intros.js here: the Overview is left out")
elif "CLIMBING_OVERVIEW" not in p.read_text():
    t = p.read_text()
    t = t.replace("import { LONG } from './intros_long.js';\n",
                  "import { LONG } from './intros_long.js';\nimport { CLIMBING_OVERVIEW } from '../climbing/overview.js';\n", 1)
    if "CLIMBING_OVERVIEW" not in t:
        raise SystemExit("intros.js: the import of LONG was not found")
    end = t.index("\n};", t.index("export const INTRO"))
    p.write_text(t[:end] + "\n  climbing: CLIMBING_OVERVIEW," + t[end:])

# the new sources
p = src / "facts/sources.js"
if "CLIMB_SOURCES" not in p.read_text():
    p.write_text(p.read_text() + "\nimport { CLIMB_SOURCES } from '../climbing/sources.js';\nObject.assign(SOURCES, CLIMB_SOURCES);\n")

# the data block
p = app / "assemble.py"
t = p.read_text()
m = re.search(r"DATA_KEYS = \((.*?)\)\.split\(\)", t, re.S)
if not m:
    raise SystemExit("assemble.py: DATA_KEYS not found")
if not re.search(r"[\s\"]climb[\s\"]", m.group(1)):
    body = m.group(1)
    k = body.rindex('"')
    p.write_text(t[: m.start(1)] + body[:k] + " climb" + body[k:] + t[m.end(1) :])
print("wired")
