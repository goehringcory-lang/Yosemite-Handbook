"""Add the deeper bear page to a copy of the handbook code.  Usage: python3 apply.py PATH/TO/app
Safe to run twice. Existing fact sentences are not reworded, so kept facts are still found by their words."""
import re, shutil, sys
from pathlib import Path

src = Path(sys.argv[1]) / 'src'
here = Path(__file__).resolve().parent
shutil.copy(here / 'bear.js', src / 'facts/bear.js')

def edit(name, old, new):
    p = src / name
    s = p.read_text()
    if new in s:
        return
    assert old in s, f'anchor not found in {name}: {old!r}'
    p.write_text(s.replace(old, new, 1))

key = src / 'facts/key.js'
s = key.read_text()
if 'bear: BEAR,' not in s:
    i = s.index('  bear: {')
    m = re.search(r'\n  [a-z]\w*: \{\n', s[i + 10:])
    s = s[:i] + '  bear: BEAR,\n' + s[i + 10 + m.start() + 1:]
    s = s.replace('export const KEY = {', "import { BEAR } from './bear.js';\nexport const KEY = {", 1)
    key.write_text(s)

edit('facts/sources.js', 'export const SOURCES = {', "import { BEAR_SOURCES } from './bear.js';\nexport const SOURCES = {\n  ...BEAR_SOURCES,")
for f, name, const in [('questions.js', 'QA', 'BEAR_QA'), ('myths.js', 'MYTHS', 'BEAR_MYTHS'), ('myths.js', 'SAFE', 'BEAR_SAFE'), ('teach.js', 'NEWS', 'BEAR_NEWS')]:
    edit(f, f'export const {name} = [', f"import {{ {const} }} from './facts/bear.js';\nexport const {name} = [\n  ...{const},")

# the long introduction, under the short first paragraph. Skip if the handbook already draws introductions another way.
edit('page.js', "  para(t, c.what, 'lede');\n", "  para(t, c.what, 'lede');\n  (FACTS[c.id]?.intro || []).forEach(x => para(t, x, 'intro'));\n")
css = Path(sys.argv[1]) / 'page.css'
if '.ptop .intro' not in css.read_text():
    css.write_text(css.read_text() + '\n.ptop .intro { max-width: 68ch; }\n')
