#!/usr/bin/env python3
"""Turns the Forest page of a copy of working_files_v3 into the Trees page.

    python3 -I apply.py /path/to/working_files_v3

Safe to run twice. Each edit names the text it goes by, and the script stops, having written nothing,
if that text is not there exactly once. Edits marked "optional" are skipped with a line on the screen instead.
"""
import hashlib
import re
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = Path(sys.argv[1]).resolve()
APP = ROOT / "app"
SRC = APP / "src"

# the old page and the old cards, as they were when the new ones were written (2026-12-23, about 09:33 UTC)
OLD = {
    "chapter": "63341db379fae23d62779ded6316817c284b670d3e040af30c845c10102ccf18",
    "facts": "15c92c90839d37ee83f5b76cca35c29a2910c482b37577488639610bd5f82b2d",
    "cards": "eb97863f6f474dbc917b994aaec8a7f3a2408e8446a70b21c0861004e3eeab62",
}

pending = {}


def read(path):
    return pending[path] if path in pending else path.read_text(encoding="utf-8")


def edit(path, old, new, done, optional=False):
    text = read(path)
    if done in text:
        return
    found = text.count(old)
    if found != 1:
        if optional:
            print(f"SKIPPED in {path.name}: looked for {old[:70]!r}, found it {found} times")
            return
        raise SystemExit(f"{path.name}: expected {old[:70]!r} once, found it {found} times. Nothing was written.")
    pending[path] = text.replace(old, new, 1)


def block(text, opener, closer, name):
    """The start of opener and the start of the first closer after it."""
    if text.count(opener) != 1:
        raise SystemExit(f"{name}: expected {opener!r} once, found it {text.count(opener)} times. Nothing was written.")
    a = text.index(opener)
    b = text.find(closer, a + len(opener))
    if b < 0:
        raise SystemExit(f"{name}: no end found for {opener!r}. Nothing was written.")
    return a, b


def add_to_block(path, opener, closer, line, done):
    text = read(path)
    if done in text:
        return
    _, b = block(text, opener, closer, path.name)
    pending[path] = text[: b + 1] + line + text[b + 1 :]


def changed(what, old):
    if hashlib.sha256(old.encode()).hexdigest() != OLD[what]:
        print(f"NOTE: the old {what} of the page changed after the new one was written. Look for anything new in it:\n{old}\n")


# ---------- quick numbers, facts and tips
life = SRC / "facts/life.js"
text = read(life)
if "forest: TREES_PAGE," not in text:
    a, b = block(text, "\n  forest: {\n", "\n  },\n", life.name)
    changed("facts", text[a + 1 : b + len("\n  },\n")])
    pending[life] = text[: a + 1] + "  forest: TREES_PAGE,\n" + text[b + len("\n  },\n") :]
    edit(
        life,
        "\nexport const LIFE = {\n",
        "import { TREES_PAGE } from './trees.js';\n\nexport const LIFE = {\n",
        "from './trees.js'",
    )
# two facts about trees move from Plants to Trees
for first, last in (
    ("          [\n            'California buckeye drops its leaves at the start of summer.',\n", "            'buckeye',\n          ],\n"),
    ("          [\n            'Blue oaks can drop their leaves in a bad drought.',\n", "            'oakdrought',\n          ],\n"),
):
    text = read(life)
    if first in text:
        a, b = block(text, first, last, life.name)
        pending[life] = text[:a] + text[b + len(last) :]

# Plants said that no trees grow above 9,500 feet. Whitebark pines do, and the Trees page shows them there.
edit(
    life,
    "            'Above about 9,500 feet, no trees.',\n"
    "            'The alpine belt covers about 54,000 acres. Plants there stay small and close to the ground.',\n"
    "            'plants',\n",
    "            'Alpine, above the last trees.',\n"
    "            'Park pages start this belt at about 9,500 feet, and whitebark pines hold out higher. It covers about 54,000 acres. Plants there stay small and close to the ground.',\n"
    "            'plants treeplots',\n",
    "'Alpine, above the last trees.'",
    optional=True,
)

# ---------- sources, introduction, questions, corrections
edit(
    SRC / "facts/sources.js",
    "\nexport const SOURCES = {\n",
    "\nimport { TREE_SOURCES } from './trees.js';\nexport const SOURCES = {\n  ...TREE_SOURCES,\n",
    "...TREE_SOURCES",
)
intros = SRC / "facts/intros.js"
edit(
    intros,
    "\nconst GROUPS = [",
    "import { TREES_PAGE } from './trees.js';\n\nconst GROUPS = [",
    "from './trees.js'",
)
add_to_block(intros, "export const INTRO = {\n", "\n};", "  forest: TREES_PAGE.intro,\n", "forest: TREES_PAGE.intro")
for file, name, mine in (("questions.js", "QA", "TREE_QA"), ("myths.js", "MYTHS", "TREE_MYTHS")):
    edit(
        SRC / file,
        f"export const {name} = [\n",
        f"import {{ {mine} }} from './facts/trees.js';\nexport const {name} = [\n  ...{mine},\n",
        f"...{mine}",
    )
questions = SRC / "questions.js"
edit(
    questions,
    "Crowding made it worse, because we kept fire out for a century and too many trees were sharing the water.",
    "Crowding made it worse, because too many trees were sharing the water.",
    "because too many trees were sharing the water",
    optional=True,
)
edit(
    questions,
    "In other places what you see was killed by fire, so it is worth asking which one you are looking at.",
    "A black trunk is another story: see the page on fire.",
    "A black trunk is another story",
    optional=True,
)
SMELL = "    'To tell it from a ponderosa pine, hold a cone. Ponderosa cones prick your hand, and Jeffrey cones mostly do not.',\n    'trees',\n"
edit(questions, SMELL + "    'plants',\n", SMELL + "    'forest',\n", SMELL + "    'forest',\n", optional=True)
PINES = "whitebark grows just below the summits.',\n    'trees',\n"
edit(
    questions,
    PINES + "    'plants.2',\n    'Field-guide knowledge',\n    '',\n",
    PINES + "    'forest.5',\n    'Cone-bearing Trees of Yosemite',\n    'https://www.yosemite.ca.us/library/cone-bearing_trees/',\n",
    PINES + "    'forest.5',\n",
    optional=True,
)

# ---------- the name of the page
edit(SRC / "guide.js", "forest: ['Forest', 'Forest and trees'],", "forest: ['Trees', 'The trees of Yosemite'],", "forest: ['Trees',")
edit(ROOT / "scripts/page_names.mjs", "forest: 'Forest and trees',", "forest: 'The trees of Yosemite',", "forest: 'The trees", optional=True)
edit(SRC / "species.js", "(see the page on forests)", "(see the page on trees)", "(see the page on trees)", optional=True)
edit(SRC / "history/albums.js", "['Read on: the forest', 'forest']", "['Read on: the trees', 'forest']", "Read on: the trees", optional=True)

# ---------- the pictures and their data
app = SRC / "app.js"
edit(
    app,
    "import { sheet, factSheet } from './print.js';\n",
    "import { TREE_SCENES } from './trees/scenes.js';\nimport { sheet, factSheet } from './print.js';\n",
    "from './trees/scenes.js'",
)
add_to_block(app, "Object.assign(\n  ST,\n", "\n);", "  TREE_SCENES,\n", "  TREE_SCENES,\n")
assemble = APP / "assemble.py"
text = read(assemble)
if not re.search(r"\btrees\b", text):
    a, b = block(text, "DATA_KEYS = (\n", '"\n).split()', assemble.name)
    pending[assemble] = text[:b] + " trees" + text[b:]
style = APP / "page.css"
text = read(style)
new = (HERE / "blocks/trees.css").read_text(encoding="utf-8")
FIRST, LAST = "/* ---------- the pictures of the trees */\n", "/* ---------- end of the pictures of the trees */\n"
if FIRST in text:
    a, b = block(text, FIRST, LAST, style.name)
    pending[style] = text[:a] + new + text[b + len(LAST) :]
else:
    edit(style, "/* ---------- full picture */\n", new + "\n/* ---------- full picture */\n", FIRST)

# ---------- the words of the page, and what to do outside
chapters = SRC / "chapters.js"
text = read(chapters)
a, b = block(text, "  {\n    id: 'forest',\n", "\n  },\n", chapters.name)
b += len("\n  },\n")
if "k: 'trees_climb'" not in text[a:b]:
    changed("chapter", text[a:b])
pending[chapters] = text[:a] + (HERE / "blocks/chapter_forest.js").read_text(encoding="utf-8") + text[b:]
stops = SRC / "stops.js"
edit(
    stops,
    "    act: 'Pace out a square, ten steps on a side. Count the living trees, the dead ones and the seedlings. You have just done what forest crews do here, on a smaller piece.',\n"
    "    arrive: 'Put your back against a tree. A scientist may know it by number.',\n",
    "    act: 'Stand in a line up a slope or a stairway. Each person is 1,000 feet, from 2,000 to 12,000. Call out a tree, and everyone who stands where it grows raises a hand. Watch the wave of hands climb the line.',\n"
    "    arrive: 'Look at the ground first. Which tree dropped that cone?',\n",
    "Which tree dropped that cone?",
)

# ---------- the species cards: a drawing of the tree, and its elevation as a strip
cards = SRC / "field/cards.js"
edit(
    cards,
    "import { credit } from '../meet.js';\n",
    "import { credit } from '../meet.js';\nimport { plate, strip } from '../trees/plate.js';\n",
    "from '../trees/plate.js'",
)
edit(
    cards,
    "  if (pic) {\n"
    "    const f = H('figure', {}, d);\n"
    "    H('img', { src: pic.src, alt: k.n, width: 360, height: 360 }, f);\n"
    "    H('figcaption', {}, f, pic.credit);\n"
    "  }\n",
    "  if (pic || k.el) {\n"
    "    const f = H('figure', {}, d);\n"
    "    if (pic) {\n"
    "      H('img', { src: pic.src, alt: k.n, width: 360, height: 360 }, f);\n"
    "      H('figcaption', {}, f, pic.credit);\n"
    "    }\n"
    "    if (k.el) drawings(f, k.el);\n"
    "  }\n",
    "if (k.el) drawings(f, k.el);",
)
edit(
    cards,
    "    H('dt', {}, dl, label);\n    H('dd', {}, dl, text);\n  });\n",
    "    H('dt', {}, dl, label);\n    H('dd', {}, dl, text);\n"
    "    if (label === 'Where' && k.el) {\n"
    "      H('dt', {}, dl, 'Elevation');\n"
    "      strip(H('dd', {}, dl), k.el);\n"
    "    }\n  });\n",
    "strip(H('dd', {}, dl), k.el);",
)
edit(
    cards,
    "      else H('span', { class: 'sp-no' }, b, k.s.split(',')[0]);\n",
    "      else if (k.el) plate(b, k.el[0], true);\n      else H('span', { class: 'sp-no' }, b, k.s.split(',')[0]);\n",
    "plate(b, k.el[0], true)",
)
text = read(cards).replace("import { plate, strip } from", "import { plate, drawings, strip } from")
if text != read(cards):
    pending[cards] = text
old = SRC / "field/forest.js"
if "trees/zones.js" not in read(old):
    changed("cards", read(old))

edit(
    cards,
    "  if (k.page) btn(bar, `More on the ${get(k.page).nav} page`, () => A.go(k.page), true);\n",
    "  if (k.page) {\n"
    "    const { nav, title } = get(k.page);\n"
    "    btn(bar, `More on the ${/^The /.test(nav) ? title : nav} page`, () => A.go(k.page), true);\n"
    "  }\n",
    "/^The /.test(nav)",
    optional=True,
)

# ---------- the quiz, the list of saved facts, the page about the handbook
trivia = SRC / "trivia_questions.js"
edit(
    trivia,
    "  ['Which pine holds its cones shut on the tree until a fire comes?', 'Knobcone pine', ['Sugar pine', 'Jeffrey pine', 'Western white pine'], 'forest|A knobcone pine holds'],\n",
    (HERE / "blocks/trivia.js").read_text(encoding="utf-8"),
    "'forest|A knobcone pine wears'",
)
moved = SRC / "moved.js"
edit(
    moved,
    "  forest: [1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 16, 17, 18, 21, 22],\n",
    "  forest: [31, 24, 28, 23, 33, 36, 0, 37, 38, 0, 40, 0, 41, 45, 46], // 0: the fact is on the Fire page now\n",
    "0: the fact is on the Fire page now",
    optional=True,
)
edit(
    moved,
    "  plants: [1, 2, 3, 4, 5, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 29, 30, 31, 32],\n",
    "  plants: [1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 27, 28, 29, 30],\n",
    "  plants: [1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 27, 28, 29, 30],\n",
    optional=True,
)
edit(
    SRC / "about.js",
    "    'Fire and forest',\n",
    "    'Fire and trees',\n",
    "'Fire and trees'",
    optional=True,
)
edit(
    SRC / "about.js",
    "      'Meadows: National Park Service vegetation map, 1997.',\n",
    "      'Trees and their elevations: National Park Service vegetation plots of 1988 to 1993 and of 1998 and 1999, and the vegetation map drawn from air photographs of 1997. The ranges are our own count.',\n"
    "      'Meadows: National Park Service vegetation map, 1997.',\n",
    "'Trees and their elevations:",
    optional=True,
)
edit(
    SRC / "about.js",
    "The ranges are our own count.',\n",
    "The ranges are our own count.',\n"
    "      'The mountains behind the climb on the Trees page: worked out from the elevation grid of the USGS 3D Elevation Program and colored by the vegetation map of 1997.',\n",
    "'The mountains behind the climb",
    optional=True,
)
readme = ROOT / "README.md"
edit(
    readme,
    "| `app/src/counts/` |",
    "| `app/src/trees/` | The Trees page: the climb, the ranges, the two sides of a mountain, the map, the leaf key, and the drawings on the tree cards |\n| `app/src/counts/` |",
    "| `app/src/trees/` |",
    optional=True,
)

edit(
    readme,
    "| Fish and frogs map | ",
    "| Trees page | `app/src/trees/`, `app/src/facts/trees.js`, `data/d_trees.json`, made by `scripts/trees/` in four steps |\n| Fish and frogs map | ",
    "| Trees page | ",
    optional=True,
)
edit(
    readme,
    "made by `scripts/trees/` in three steps",
    "made by `scripts/trees/` in four steps",
    "made by `scripts/trees/` in four steps",
    optional=True,
)

# ---------- write
copied = 0
for source in sorted((HERE / "files").rglob("*")):
    if source.is_file():
        target = ROOT / source.relative_to(HERE / "files")
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(source, target)
        copied += 1
# the record of how the data was made
for source in sorted((HERE / "data_scripts").glob("*.py")):
    target = ROOT / "scripts/trees" / source.name
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)
    copied += 1
for path, new in pending.items():
    path.write_text(new, encoding="utf-8")
print(f"Trees page added: {len(pending)} files edited, {copied} files copied.")
print("Then: python3 app/assemble.py OUTPUT.html   and   node scripts/trivia_snapshots.mjs")
