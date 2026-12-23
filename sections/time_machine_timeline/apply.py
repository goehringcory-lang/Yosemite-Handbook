#!/usr/bin/env python3
"""Put the drag-across timeline at the head of the Time machine page.

    python3 apply.py ../working_files_v3            add it (running it twice changes nothing)
    python3 apply.py ../working_files_v3 --check    say what would change, write nothing
    python3 apply.py ../working_files_v3 --force    also replace copies of the new files or styles that were edited

Nothing is written unless every change can be made. Build and test as usual afterwards.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
CSS_START = '/* ---------- the line at the head of the Time machine page'
CSS_END = '/* ---------- end of the line at the head of the Time machine page */\n'
OLD_WHAT = ('Four ways to look back: forty-two years of satellite pictures, a map from the 1890s, '
            'a laser scan of the ground, and all of it on one line.')
NEW_WHAT = 'Drag one timeline from the first people to today, then look back in four more ways.'


def read(path):
    with open(path, encoding='utf-8') as f:
        return f.read()


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    check, force = '--check' in sys.argv, '--force' in sys.argv
    if len(args) != 1:
        sys.exit(__doc__)
    app = os.path.join(args[0], 'app')
    if not os.path.isdir(os.path.join(app, 'src', 'history')):
        sys.exit(f'{args[0]} does not look like working_files_v3 (no app/src/history)')

    before, after = {}, {}
    problems, notes = [], []

    def text(rel):
        if rel not in after:
            before[rel] = after[rel] = read(os.path.join(app, rel))
        return after[rel]

    def swap(rel, old, new):
        """replace one exact piece, unless that was done already"""
        s = text(rel)
        if new in s:
            return
        if s.count(old) != 1:
            problems.append(f'{rel}: expected one copy of the line below, found {s.count(old)}\n      {old.strip()}')
            return
        after[rel] = s.replace(old, new)

    def add_import(rel, line):
        s = text(rel)
        if line in s:
            return
        imports = list(re.finditer(r'^import .*;\n', s, re.M))
        if not imports:
            problems.append(f'{rel}: found no import lines')
            return
        end = imports[-1].end()
        after[rel] = s[:end] + line + s[end:]

    # ---------- the two new files
    for name in ('dragline.js', 'dragline_dates.js'):
        rel = f'src/history/{name}'
        new = read(os.path.join(HERE, name))
        path = os.path.join(app, rel)
        before[rel] = read(path) if os.path.exists(path) else None
        after[rel] = new
        if before[rel] not in (None, new) and not force:
            problems.append(f'{rel} is there already and is not the same as here. --force replaces it.')

    # ---------- the group page calls it
    add_import('src/home.js', "import { dragline } from './history/dragline.js';\n")
    swap('src/home.js',
         'export function group(g, { below, band }) {\n',
         'export function group(g, { below, band, rest }) {\n')
    swap('src/home.js',
         "  wall(H('div', { class: 'wallp' }, below), g, A, env.D);\n",
         "  const wallp = H('div', { class: 'wallp' }, below);\n"
         '  wall(wallp, g, A, env.D);\n'
         '  // the Time machine page opens with its line of dates; rest is the date an address such as #time.battalion asks for\n'
         "  if (g.id === 'time') dragline(wallp, rest);\n")

    # ---------- an address can point at one date: #time.battalion
    swap('src/app.js',
         '      group(g, { below: part.below, band: part.tips });\n',
         '      group(g, { below: part.below, band: part.tips, rest });\n')
    swap('src/app.js',
         "  address(open.id + (rest && c ? '.' + rest : ''), push && !same);\n",
         "  address(open.id + (rest && (c || open.id === 'time') ? '.' + rest : ''), push && !same);\n")

    # ---------- the search box finds the new dates
    add_import('src/search.js', "import { MORE } from './history/dragline_dates.js';\n")
    search = text('src/search.js')
    if "'time.' + d.id" not in search:
        spot = list(re.finditer(r'^  PATHS\.forEach\(.*\n', search, re.M))
        if len(spot) != 1:
            problems.append('src/search.js: did not find the PATHS.forEach line that the dates go after')
        else:
            end = spot[0].end()
            line = ("  MORE.forEach(d => add('date', 'Date in history', `${d.t} (${d.when})`, d.p, "
                    "d.mark || '', 'time.' + d.id, 4));\n")
            after['src/search.js'] = search[:end] + line + search[end:]

    # ---------- the line of text under "Time machine" (only if nobody has rewritten it)
    tools = text('src/facts/tools.js')
    if NEW_WHAT not in tools:
        if tools.count(OLD_WHAT) == 1:
            after['src/facts/tools.js'] = tools.replace(OLD_WHAT, NEW_WHAT)
        else:
            notes.append('facts/tools.js: the text under "Time machine" has changed, so it is left as it is.')

    # ---------- styles
    css = read(os.path.join(HERE, 'dragline.css'))
    page = text('page.css')
    if CSS_START not in page:
        after['page.css'] = page.rstrip('\n') + '\n\n' + css
    else:
        i = page.index(CSS_START)
        j = page.find(CSS_END, i)
        if j < 0:
            problems.append('page.css: the timeline styles are there, but their end comment is gone')
        elif page[i:j + len(CSS_END)] != css:
            if force:
                after['page.css'] = page[:i] + css + page[j + len(CSS_END):]
            else:
                problems.append('page.css holds other timeline styles than these. --force replaces them.')

    # ---------- every date needs a source that exists
    sources = set(re.findall(r"^\s*'?([A-Za-z0-9_]+)'?:\s*\[", read(os.path.join(app, 'src/facts/sources.js')), re.M))
    dates = after['src/history/dragline_dates.js']
    sources |= set(re.findall(r'^  ([A-Za-z0-9_]+): \[', dates.split('MORE_SOURCES = {')[1], re.M))
    asked = {k for s in re.findall(r"^    src: '([^']*)'", dates, re.M) for k in s.split()}
    if asked - sources:
        notes.append('Source keys that no longer exist (their links will not show): ' + ', '.join(sorted(asked - sources)))
    events = read(os.path.join(app, 'src/history/events.js'))
    twice = set(re.findall(r"\bid: '([^']+)'", events)) & set(re.findall(r"^    id: '([^']+)'", dates, re.M))
    if twice:
        notes.append('These ids are in events.js and in dragline_dates.js, so they show twice: ' + ', '.join(sorted(twice)))

    changed = [rel for rel in after if after[rel] != before[rel]]
    for n in notes:
        print('note:', n)
    if problems:
        print('Nothing was written. These could not be done:')
        for p in problems:
            print('  -', p)
        sys.exit(1)
    if not changed:
        print('Already in place. Nothing to do.')
        return
    for rel in changed:
        print(('would change ' if check else 'changed ') + 'app/' + rel)
        if not check:
            with open(os.path.join(app, rel), 'w', encoding='utf-8', newline='') as f:
                f.write(after[rel])
    if not check:
        print('Now build as usual: python3 app/assemble.py <out.html>')


if __name__ == '__main__':
    main()
