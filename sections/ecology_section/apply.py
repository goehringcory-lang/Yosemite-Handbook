#!/usr/bin/env python3
"""Put the Ecology page into a copy of the handbook's app folder.

    python3 apply.py <app folder>        (the folder that holds assemble.py)

It copies the files in src/ (beside this script) to <app>/src/ecology/ and makes a few small edits:
guide.js (the page and its tab name), app.js (its pictures), facts/index.js (its facts),
facts/sources.js (new source keys), stops.js (one activity line), page.css (its styles)
and, from intro.md, facts/intros.js (the four paragraph introduction).
Running it twice changes nothing the second time. It stops with a message if a file no longer looks as expected.
The old "links" chapter, web() in stages.js and WEB in chapters.js are left in place and are no longer shown.
"""
import json, pathlib, re, shutil, sys

HERE = pathlib.Path(__file__).resolve().parent
APP = pathlib.Path(sys.argv[1]).resolve()
SRC = APP / 'src'


def edit(path, old, new, done):
    """Replace old by new once, unless the text `done` shows that it is already there."""
    text = path.read_text(encoding='utf-8')
    if done in text:
        return
    if text.count(old) != 1:
        sys.exit(f'{path.name}: expected to find this once, found it {text.count(old)} times:\n{old}')
    path.write_text(text.replace(old, new), encoding='utf-8')
    print('edited', path.relative_to(APP))


# 1. the files of the page
(SRC / 'ecology').mkdir(exist_ok=True)
for f in sorted((HERE / 'src').glob('*.js')):
    shutil.copyfile(f, SRC / 'ecology' / f.name)
    print('copied src/ecology/' + f.name)

# 2. the page and the name of its tab. It comes after the chapter files, so it takes the place of the old "links"
g = SRC / 'guide.js'
edit(g, "import { TOOLS, LOOK_IDS, PROGRAM_IDS } from './learn.js';\n",
     "import { TOOLS, LOOK_IDS, PROGRAM_IDS } from './learn.js';\nimport { ECOLOGY_PAGE } from './ecology/page.js';\n",
     "from './ecology/page.js'")
edit(g, "  FIREFALL_PAGE,\n].forEach(", "  FIREFALL_PAGE,\n  ECOLOGY_PAGE,\n].forEach(", '  ECOLOGY_PAGE,\n')
edit(g, "  links: ['Connections', 'How it all connects'],\n",
     "  links: ['Ecology', 'Ecology'],\n", "links: ['Ecology', 'Ecology']")

# 3. its pictures, last, so that web() takes the place of the old one
a = SRC / 'app.js'
edit(a, "import { COUNT_SCENES } from './counts/scenes.js';\n",
     "import { COUNT_SCENES } from './counts/scenes.js';\nimport { ECOLOGY_SCENES } from './ecology/scenes.js';\n",
     "from './ecology/scenes.js'")
edit(a, "  COUNT_SCENES,\n);", "  COUNT_SCENES,\n  ECOLOGY_SCENES,\n);", '  ECOLOGY_SCENES,\n);')

# 4. its facts, last, so that they take the place of the old "links" facts
i = SRC / 'facts' / 'index.js'
edit(i, "import { sourceOf } from './sources.js';\n",
     "import { ECOLOGY } from '../ecology/facts.js';\nimport { sourceOf } from './sources.js';\n",
     "from '../ecology/facts.js'")
edit(i, "  ...FIREFALL,\n};", "  ...FIREFALL,\n  ...ECOLOGY,\n};", '  ...ECOLOGY,\n')

# 5. new source keys
s = SRC / 'facts' / 'sources.js'
text = s.read_text(encoding='utf-8')
keys = (HERE / 'sources_new.js').read_text(encoding='utf-8')
add = []
for block in keys.split('\n\n'):
    name = block.strip().split(':', 1)[0].strip()
    if not name or name.startswith('//'):
        continue
    if f'\n  {name}: [' not in text:
        add.append(block.rstrip())
if add:
    end = text.rindex('\n};')
    s.write_text(text[:end] + '\n  // ---------- the Ecology page\n' + '\n'.join(add) + text[end:], encoding='utf-8')
    print('edited src/facts/sources.js:', len(add), 'new keys')

# 6. the activity for a group
st = SRC / 'stops.js'
t = st.read_text(encoding='utf-8')
start = t.index('\n  links: {')
stop = t.index('\n  },', start)
act = "\n  links: {\n    act: 'Give everyone a card: glacier, snow, river, meadow, fire, black oak, acorn, bear, frog, trout, visitor. Pass a ball of string to someone you depend on, and say why. When the web is tight, “snow” lets go.',"
block = t[start:stop]
if 'glacier, snow, river' not in block:
    j = block.index('\n    act:')
    k = block.index('\n    ', j + 5)
    block = act + block[k:]
    st.write_text(t[:start] + block + t[stop:], encoding='utf-8')
    print('edited src/stops.js')

# 7. its styles
css = APP / 'page.css'
have = css.read_text(encoding='utf-8')
mine = (HERE / 'ecology.css').read_text(encoding='utf-8')
if '/* ---------- Ecology: the web, the year and the ice ---------- */' not in have:
    css.write_text(have.rstrip('\n') + '\n\n' + mine, encoding='utf-8')
    print('edited page.css')

# 8. the introduction, from intro.md
intros = SRC / 'facts' / 'intros.js'
if intros.exists():
    body = (HERE / 'intro.md').read_text(encoding='utf-8').split('### New source keys')[0]
    paras = [p.strip() for p in body.split('\n\n') if p.strip() and not p.startswith(('#', 'Sources:'))]
    src = re.search(r'^Sources: (.*)$', body, re.M).group(1).strip()
    (SRC / 'ecology' / 'intro.js').write_text(
        '// The introduction of the Ecology page. apply.py writes this from intro.md.\nexport const ECOLOGY_INTRO = '
        + json.dumps({'text': paras, 'src': src}, ensure_ascii=False, indent=2) + ';\n', encoding='utf-8')
    t = intros.read_text(encoding='utf-8')
    if "from '../ecology/intro.js'" not in t:
        a, b = "import { LONG } from './intros_long.js';\n", "  bear: { text: BEAR.intro },\n"
        if t.count(a) == 1 and t.count(b) == 1:
            t = t.replace(a, a + "import { ECOLOGY_INTRO } from '../ecology/intro.js';\n").replace(b, b + '  links: ECOLOGY_INTRO,\n')
            intros.write_text(t, encoding='utf-8')
            print('edited src/facts/intros.js')
        else:
            print('NOTE: intros.js has changed. Add the introduction by hand: src/ecology/intro.js, page id "links".')
else:
    print('NOTE: no facts/intros.js here. The introduction is in intro.md.')
print('done')
