"""Add two pictures to a copy of the handbook code: Grinnell's slice across the Sierra (Mammals)
and "Where bear food grows" (Bear).

Usage: python3 -I apply.py PATH/TO/working_files_v3

It copies four files and makes small edits. Every edit is found by the text next to it; if any
place cannot be found, nothing is written. Safe to run twice.
"""
import shutil
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
root = Path(sys.argv[1]).resolve()
app, data = root / 'app', root / 'data'

COPY = [
    (here / 'src/mammals/slice.js', app / 'src/mammals/slice.js'),
    (here / 'src/mammals/slice_data.js', app / 'src/mammals/slice_data.js'),
    (here / 'src/bear/habitat.js', app / 'src/bear/habitat.js'),
    (here / 'data/d_bearfood.json', data / 'd_bearfood.json'),
]

SLICE_CHAPTER = """      {
        k: 'grinslice',
        t: 'Grinnell’s slice across the Sierra',
        b: ['40 stations', 'from the Central Valley to Mono Lake, 1914 to 1920'],
        p: 'Joseph Grinnell’s team wrote down where each animal lived, and how high. This side view shows the country they worked in, from the edge of the San Joaquin Valley to Mono Lake. Pick an animal to see its heights then, and in the resurvey of 2003 to 2006.',
      },
"""

BEAR_CHAPTER = """      {
        k: 'bearfood',
        t: 'Where bear food grows',
        b: ['4 seasons', 'of grass, berries, acorns and sleep'],
        p: 'A bear’s year follows its food around the park. Move the season and watch where that food grows. The map is a model made from the park’s vegetation map, not a record of where bears have been.',
      },
"""

MAMMAL_SRC = "      ['Grinnell & Storer 1924', 'https://npshistory.com/publications/yose/grinnell-storer/contents.htm'],\n"
MAMMAL_SRC_NEW = "      ['Grinnell & Storer 1924, introduction', 'https://npshistory.com/publications/yose/grinnell-storer/introduction.htm'],\n"

BEAR_SRC = "      ['M. E. Beatty 1943, Bears of Yosemite', ''],\n"
BEAR_SRC_NEW = (
    "      ['National Park Service 1997 vegetation map of Yosemite', 'https://irma.nps.gov/DataStore/Reference/Profile/1047770'],\n"
    "      ['Graber and White 1983: black bear food habits in Yosemite', 'https://doi.org/10.2307/3872514'],\n"
    "      ['Grinnell & Storer 1924: the black bear', 'https://npshistory.com/publications/yose/grinnell-storer/mammals13.htm'],\n"
)

files, problems, edited = {}, [], set()


def edit(rel, done, anchor, new, where='before'):
    """Put new before or after the one place anchor stands, unless done is already in the file."""
    path = app / rel
    text = files.get(path)
    if text is None:
        text = files[path] = path.read_text(encoding='utf-8')
    if done in text:
        return
    if text.count(anchor) != 1:
        problems.append(f'{rel}: found {text.count(anchor)} places for {anchor.strip()[:60]!r}')
        return
    repl = new + anchor if where == 'before' else anchor + new
    files[path] = text.replace(anchor, repl)
    edited.add(path)


edit('assemble.py', '"bearfood"', 'TYPEFACES = [', 'DATA_KEYS.append("bearfood")\n\n')
edit('src/app.js', 'SLICE_SCENES', "import { MAMMAL_SCENES } from './mammals/scenes.js';\n",
     "import { SLICE_SCENES } from './mammals/slice.js';\nimport { BEARMAP_SCENES } from './bear/habitat.js';\n", 'after')
edit('src/app.js', '  SLICE_SCENES,\n', '  MAMMAL_SCENES,\n', '  SLICE_SCENES,\n  BEARMAP_SCENES,\n', 'after')
edit('src/chapters.js', "k: 'grinslice'", "      {\n        k: 'mamcount',", SLICE_CHAPTER)
edit('src/chapters.js', 'grinnell-storer/introduction.htm', MAMMAL_SRC, MAMMAL_SRC_NEW, 'after')
edit('src/facts/life.js', 'Grinnell’s slice across the Sierra', "      'Every mammal, on the map',\n",
     "      'Grinnell’s slice across the Sierra',\n", 'after')
edit('src/species.js', "k: 'bearfood'", "      {\n        k: 'bear_inc',", BEAR_CHAPTER)
edit('src/species.js', 'Reference/Profile/1047770', BEAR_SRC, BEAR_SRC_NEW, 'after')
edit('src/facts/bear.js', 'Where bear food grows, season by season', "      'Build a bear’s meal for one October day',\n",
     "      'Where bear food grows, season by season',\n", 'after')

for src, _ in COPY:
    if not src.exists():
        problems.append(f'missing {src}')

if problems:
    print('Nothing written.')
    for p in problems:
        print('  ' + p)
    sys.exit(1)

for path in edited:
    path.write_text(files[path], encoding='utf-8')
for src, dst in COPY:
    dst.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src, dst)
print(f'{len(edited)} files edited, {len(COPY)} files copied')
