"""Check the words and references of the guide, without looking at pictures.

Every fact needs a source that exists, a full stop, and plain punctuation. Every page needs six quick numbers and tips.
Every fact named on the front page, and every page named by a question, a correction, a news item, a prop, a program or
a learning path has to exist.
"""

import asyncio
import json
import subprocess

from common import HERE, guide

FACTS = r"""
import { FACTS, LIST, factNamed } from '%(src)s/facts/index.js';
import { SOURCES } from '%(src)s/facts/sources.js';
import { HOME, GROUP } from '%(src)s/facts/tools.js';
const bad = [], used = new Set();
for (const [page, c] of Object.entries(FACTS)) {
  if (!c.what || (c.glance || []).length !== 6) bad.push(`${page}: opening line or quick numbers`);
  if (!c.tips) bad.push(`${page}: no tips`);
  for (const [heading, facts] of c.facts)
    for (const f of facts) {
      const [text, more, keys] = f, all = text + ' ' + more;
      if (f.length !== 3) bad.push(`${page}: ${heading}: a fact with ${f.length} parts`);
      if (!keys) bad.push(`${page}: no source: ${text}`);
      (keys || '').split(' ').filter(Boolean).forEach(k => (used.add(k), SOURCES[k] || bad.push(`${page}: unknown source ${k}`)));
      if (!/[.?!”]$/.test(text) || (more && !/[.?!”)]$/.test(more))) bad.push(`${page}: no full stop: ${all.slice(0, 70)}`);
      if (/[—]| – | - |'|"/.test(all)) bad.push(`${page}: punctuation: ${all.slice(0, 70)}`);
    }
}
const seen = new Map();
LIST.forEach(f => (seen.has(f.text) ? bad.push(`twice: ${f.text} (${seen.get(f.text)}, ${f.page})`) : seen.set(f.text, f.page)));
[HOME, ...Object.values(GROUP)].forEach(g => (g.top || []).forEach(t => factNamed(t) || bad.push('no such fact: ' + t)));
const urls = Object.entries(SOURCES).filter(([k, s]) => !s[0] || (s[1] && !/^https?:/.test(s[1]))).map(([k]) => k);
console.log(JSON.stringify({ facts: LIST.length, sources: used.size, unused: Object.keys(SOURCES).filter(k => !used.has(k)), urls, bad }));
"""
PAGES = r"""() => {
  const bad = [], page = (where, h) => {
    const [id, n] = String(h).split('.'), c = __yg.ALL.find(c => c.id === id);
    if (!c) bad.push(`${where}: no page ${h}`);
    else if (n && c.s && !(+n >= 1 && +n <= c.s.length)) bad.push(`${where}: no picture ${h}`);
  };
  const ways = [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1));
  const { ALL, GR } = __yg;
  for (const c of ALL) {
    for (const k of ['what', 'nav']) if (!c[k] && !c.title) bad.push(`${c.id}: no ${k}`);
    if (c.tell) for (const k of ['hook', 'say', 'act', 'ask', 'door']) if (!c.tell[k]) bad.push(`${c.id}: tell.${k}`);
    if (c.tell) for (const k of ['arrive', 'leave', 'know', 'sure', 'theme']) if (!c[k]) bad.push(`${c.id}: ${k}`);
    if (c.s) c.s.forEach((s, i) => { if (!s.t || !s.p || !s.b) bad.push(`${c.id}.${i + 1}: words`); if (!__yg.ST[s.k]) bad.push(`${c.id}.${i + 1}: no scene ${s.k}`); });
  }
  for (const [name, list, at] of __words) list.forEach((q, i) => page(`${name} ${i + 1}`, at(q)));
  return { pages: ALL.length, bad };
}"""


async def main():
    source = FACTS % {"src": (HERE.parent / "app" / "src").as_posix()}
    result = subprocess.run(
        ["node", "--input-type=module", "-e", source], capture_output=True, text=True, timeout=60, check=False
    )
    if result.returncode:
        print(result.stderr[-800:])
        return
    facts = json.loads(result.stdout)
    print(facts["facts"], "facts,", facts["sources"], "sources used, not used:", facts["unused"][:12], "| bad links:", facts["urls"])
    async with guide() as (page, errors):
        words = subprocess.run(
            [
                "node",
                "--input-type=module",
                "-e",
                f"""
                const src = '{(HERE.parent / "app" / "src").as_posix()}';
                const {{ QA }} = await import(src + '/questions.js'), {{ MYTHS, SAFE }} = await import(src + '/myths.js');
                const {{ NEWS, PROPS, PROGS, PATHS }} = await import(src + '/teach.js');
                console.log(JSON.stringify([
                  ['question', QA.map(q => q[5])], ['correction', MYTHS.map(q => q[5])], ['true line', SAFE.map(q => q[2])],
                  ['news', NEWS.map(q => q[3])], ['prop', PROPS.map(q => q.ch)], ['program', PROGS.flatMap(q => q.st)],
                  ['path', PATHS.flatMap(q => q.st || q.ch || [])],
                ]));""",
            ],
            capture_output=True,
            text=True,
            timeout=60,
            check=False,
        )
        if words.returncode:
            print(words.stderr[-600:])
            return
        await page.evaluate("w => { window.__words = w.map(([n, l]) => [n, l, q => q]) }", json.loads(words.stdout))
        pages = await page.evaluate(PAGES)
    print(pages["pages"], "pages")
    for line in facts["bad"] + pages["bad"]:
        print("TROUBLE", line)


asyncio.run(main())
