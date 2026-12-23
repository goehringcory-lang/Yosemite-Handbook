"""Add the astronomy pages to a copy of the handbook code.

    python3 apply.py PATH/TO/working_files_v3

Copies the astro/ folder next to this script into app/src/astro/ and joins it to the handbook in a few places.
Safe to run again after the astro/ folder changes. Each join is matched by the line it goes next to, so the script
stops with a message, and changes nothing, if one of those lines is no longer there.
"""
import shutil
import sys
from pathlib import Path

root = Path(sys.argv[1]).resolve()
here = Path(__file__).resolve().parent
src = root / "app" / "src"

# (file, how to see that it is already there, the line it goes next to, what that line becomes)
JOINS = [
    ("facts/sources.js", "from '../astro/sources.js'",
     "import { BEAR_SOURCES } from './bear.js';\n",
     "import { BEAR_SOURCES } from './bear.js';\nimport { ASTRO_SOURCES } from '../astro/sources.js';\n"),
    ("facts/sources.js", "  ...ASTRO_SOURCES,\n",
     "export const SOURCES = {\n", "export const SOURCES = {\n  ...ASTRO_SOURCES,\n"),
    ("facts/index.js", "from '../astro/facts.js'",
     "import { sourceOf } from './sources.js';\n",
     "import { ASTRO } from '../astro/facts.js';\nimport { sourceOf } from './sources.js';\n"),
    ("facts/index.js", "  ...ASTRO,\n",
     "export const FACTS = {\n", "export const FACTS = {\n  ...ASTRO,\n"),
    ("facts/intros.js", "from '../astro/facts.js'",
     "import { LONG } from './intros_long.js';\n",
     "import { LONG } from './intros_long.js';\nimport { ASTRO_INTRO } from '../astro/facts.js';\n"),
    ("facts/intros.js", "  ...ASTRO_INTRO,\n",
     "export const INTRO = {\n", "export const INTRO = {\n  ...ASTRO_INTRO,\n"),
    ("guide.js", "from './astro/pages.js'",
     "import { NIGHT_PAGE } from './night/page.js';\n",
     "import { NIGHT_PAGE } from './night/page.js';\nimport { ASTRO_PAGES, ASTRO_IDS } from './astro/pages.js';\n"),
    ("guide.js", "  ...ASTRO_PAGES,\n", "  NIGHT_PAGE,\n", "  NIGHT_PAGE,\n  ...ASTRO_PAGES,\n"),
    ("guide.js", "['night', ...ASTRO_IDS]",
     "['astro', 'Astronomy', ['night']]", "['astro', 'Astronomy', ['night', ...ASTRO_IDS]]"),
    ("questions.js", "from './astro/talk.js'",
     "import { BEAR_QA } from './facts/bear.js';\n",
     "import { BEAR_QA } from './facts/bear.js';\nimport { ASTRO_QA } from './astro/talk.js';\n"),
    ("questions.js", "  ...ASTRO_QA,\n", "export const QA = [\n", "export const QA = [\n  ...ASTRO_QA,\n"),
    ("myths.js", "from './astro/talk.js'",
     "import { BEAR_MYTHS } from './facts/bear.js';\n",
     "import { BEAR_MYTHS } from './facts/bear.js';\nimport { ASTRO_MYTHS, ASTRO_SAFE } from './astro/talk.js';\n"),
    ("myths.js", "  ...ASTRO_MYTHS,\n", "export const MYTHS = [\n", "export const MYTHS = [\n  ...ASTRO_MYTHS,\n"),
    ("myths.js", "  ...ASTRO_SAFE,\n", "export const SAFE = [\n", "export const SAFE = [\n  ...ASTRO_SAFE,\n"),
    ("app.js", "from './astro/scenes.js'",
     "import { NIGHT_SCENES } from './night/scenes.js';\n",
     "import { NIGHT_SCENES } from './night/scenes.js';\nimport { ASTRO_SCENES } from './astro/scenes.js';\n"),
    ("app.js", "  ASTRO_SCENES,\n", "  NIGHT_SCENES,\n", "  NIGHT_SCENES,\n  ASTRO_SCENES,\n"),
    # the astronomy pictures reuse the dragging and zooming of the night sky
    ("night/scenes.js", "export function skyIn(", "function skyIn(host, dome", "export function skyIn(host, dome"),
    # the season tour's North Star stop stands on the ball field, where Polaris is at the edge of the rim
    ("night/tour.js", "walk east or south until it clears",
     "five times as far as they are apart.'",
     "five times as far as they are apart. From the middle of the school ball field it can hide just behind the rim: "
     "walk east or south until it clears.'"),
]

STYLE_START = "/* ---------- astronomy pictures (astro/) */\n"
STYLE_END = "/* ---------- end of astronomy pictures */\n"

files, problems = {}, []
for name, done, old, new in JOINS:
    text = files.get(name)
    if text is None:
        text = (src / name).read_text(encoding="utf8")
    if done not in text:
        if text.count(old) != 1:
            problems.append(f"{name}: expected this once, found it {text.count(old)} times:\n    {old.strip()}")
        else:
            text = text.replace(old, new, 1)
    files[name] = text

css_path = root / "app" / "page.css"
css = css_path.read_text(encoding="utf8")
block = STYLE_START + (here / "astro.css").read_text(encoding="utf8") + STYLE_END
if STYLE_START in css:
    a = css.index(STYLE_START)
    b = css.index(STYLE_END, a) + len(STYLE_END)
    css = css[:a] + block + css[b:]
else:
    css = css.rstrip("\n") + "\n\n" + block

if problems:
    sys.exit("Nothing was changed. Join these by hand:\n" + "\n".join(problems))

shutil.copytree(here / "astro", src / "astro", dirs_exist_ok=True)
for name, text in files.items():
    (src / name).write_text(text, encoding="utf8")
css_path.write_text(css, encoding="utf8")
print("Astronomy pages added. Rebuild with app/assemble.py.")
