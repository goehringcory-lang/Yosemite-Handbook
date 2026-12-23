#!/usr/bin/env python3
"""Adds the new Fire page to a copy of working_files_v3.

    python3 -I apply.py /path/to/working_files_v3

Safe to run twice. Each edit names the text it goes by, and the script stops, having written nothing,
if that text is not there exactly once.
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

# the block that was in facts/life.js when the new one was written (2026-12-23, about 07:00 UTC)
OLD_BLOCK_SHA = "578bef99c0c096605cd86c6c1fd6b93ebda1e0cfb30e2430d35fa460638fd94f"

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


# ---------- the Fire facts take the place of the old ones
life = SRC / "facts/life.js"
text = read(life)
if "fire: FIRE," not in text:
    a, b = block(text, "\n  fire: {\n", "\n  },\n", life.name)
    old = text[a + 1 : b + len("\n  },\n")]
    if hashlib.sha256(old.encode()).hexdigest() != OLD_BLOCK_SHA:
        print("NOTE: the old fire block in facts/life.js has changed since the new one was written. It read:\n" + old)
    pending[life] = text[: a + 1] + "  fire: FIRE,\n" + text[b + len("\n  },\n") :]
    edit(life, "export const LIFE = {\n", "import { FIRE } from './fire.js';\n\nexport const LIFE = {\n", "from './fire.js'")

# ---------- sources, introduction, questions, corrections, lines that need an update
edit(
    SRC / "facts/sources.js",
    "export const SOURCES = {\n",
    "import { FIRE_SOURCES } from './fire.js';\nexport const SOURCES = {\n  ...FIRE_SOURCES,\n",
    "...FIRE_SOURCES",
)
intros = SRC / "facts/intros.js"
edit(intros, "import { BEAR } from './bear.js';\n", "import { FIRE } from './fire.js';\nimport { BEAR } from './bear.js';\n", "from './fire.js'")
add_to_block(intros, "export const INTRO = {\n", "\n};", "  fire: FIRE.intro,\n", "fire: FIRE.intro")
for file, name, mine in (
    ("questions.js", "QA", "FIRE_QA"),
    ("myths.js", "MYTHS", "FIRE_MYTHS"),
    ("myths.js", "SAFE", "FIRE_SAFE"),
    ("teach.js", "NEWS", "FIRE_NEWS"),
):
    edit(
        SRC / file,
        f"export const {name} = [\n",
        f"import {{ {mine} }} from './facts/fire.js';\nexport const {name} = [\n  ...{mine},\n",
        f"...{mine}",
    )
# the drought myth talks about fire, so it moves with fire (the Trees page asked for this)
edit(
    SRC / "myths.js",
    "what killed it.”',\n    'Preliminary',\n    'forest',",
    "what killed it.”',\n    'Preliminary',\n    'fire',",
    "what killed it.”',\n    'Preliminary',\n    'fire',",
    optional=True,
)

# ---------- the pictures and their data
app = SRC / "app.js"
edit(
    app,
    "import { sheet, factSheet } from './print.js';\n",
    "import { FIRE_SCENES } from './fire/scenes.js';\nimport { sheet, factSheet } from './print.js';\n",
    "from './fire/scenes.js'",
)
add_to_block(app, "Object.assign(\n  ST,\n", "\n);", "  FIRE_SCENES,\n", "  FIRE_SCENES,\n")

assemble = APP / "assemble.py"
text = read(assemble)
if not re.search(r"\bfire2\b", text):
    a, b = block(text, "DATA_KEYS = (\n", '"\n).split()', assemble.name)
    pending[assemble] = text[:b] + " fire2" + text[b:]

# ---------- the words of the page
chapters = SRC / "chapters.js"
text = read(chapters)
if "k: 'firespread'" not in text:
    a, b = block(text, "  {\n    id: 'fire',\n", "\n  },\n", chapters.name)
    page = (HERE / "src/chapter_fire.js").read_text(encoding="utf-8")
    pending[chapters] = text[:a] + page + text[b + len("\n  },\n") :]

# ---------- write
for target, source in (
    (SRC / "facts/fire.js", HERE / "src/facts/fire.js"),
    (SRC / "fire/scenes.js", HERE / "src/fire/scenes.js"),
    (ROOT / "data/d_fire2.json", HERE / "data/d_fire2.json"),
):
    target.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(source, target)
for path, new in pending.items():
    path.write_text(new, encoding="utf-8")
print(f"Fire page added: {len(pending)} files edited, 3 files copied.")
print("Then: python3 app/assemble.py OUTPUT.html   and   node scripts/trivia_snapshots.mjs")
