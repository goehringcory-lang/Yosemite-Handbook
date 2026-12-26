"""Old field notes: every address leads somewhere, each note opens, and no quotation holds a word that must not be shown.

notes.py K N [SIZE] [THEME]     part K of N, for running several at once, as four.sh does
"""

import asyncio
import json
import re
import sys
from codecs import decode

from common import HERE, go, guide

# parts of words that old books use for Native people, trees, and animals, written so that nobody has to read them here
NEVER = re.compile(
    r"\b(" + decode(r"fdhnj|qvttre|cncbbfr|erqfxva|pbba|unysoerrq|unys-oerrq|vawha", "rot13") + ")", re.IGNORECASE
)
# a note about one of these has no place on the map
SECRET = re.compile(
    r"\b(owl|goshawk|falcon|eagle|bighorn|fisher|wolverine|red-fox|frog|toad|turtle|salamander|pika|mountain-beaver|slipper)\b"
)
EXCEPT = {"The sheep in the glacier"}  # a ram that the ice had kept for centuries. The find was published in 1933

# opens the note of an address, and tells what is wrong with it
OPEN = """async ([address, id, title]) => {
  __yg.go(address);
  await nap(30);
  const wrong = [], day = address.startsWith('day.'),
    e = document.querySelector(day ? '.cal-t article' : `#below [data-note="${id}"]`);
  if (!e) return [`${address}: the note is not on the page`];
  const heading = e.querySelector('h3, h5')?.textContent || '';
  if (!heading.startsWith(title)) wrong.push(`${address}: ${heading} instead of ${title}`);
  if (!day && !e.classList.contains('hit')) wrong.push(`${address}: the note is not marked`);
  if (/undefined|NaN|\\[object/.test(e.innerText)) wrong.push(`${address}: broken words`);
  if (!e.querySelector('.cite a')?.href.startsWith('https://')) wrong.push(`${address}: no link to the printed page`);
  return wrong;
}"""
# what is on the page now: letters that are too small, and words that are wider than the screen
LOOK = """([where, box]) => {
  const wrong = new Set();
  for (const e of document.querySelectorAll(box + ' *')) {
    if (e.id === 'tblbtn' || !e.getClientRects().length || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
    const words = e.textContent.trim().slice(0, 40);
    if (parseFloat(getComputedStyle(e).fontSize) < 15) wrong.add(`${where}: small letters: ${words}`);
    if (e.closest('.nb-n, .paper, #read') && e.getBoundingClientRect().right > innerWidth + 1) wrong.add(`${where}: wider than the screen: ${words}`);
  }
  return [...wrong];
}"""
# on a page with cards of species: the tag for old notes finds the cards that have them
TAG = """async page => {
  __yg.go(page);
  await nap(300);
  const wrong = [], tag = [...document.querySelectorAll('.sp-chips button')].find(b => b.textContent === 'Old field notes');
  if (!tag) return [0, 0, wrong];
  tag.click();
  await nap(50);
  document.querySelectorAll('.sp-more').forEach(b => b.click());
  await nap(50);
  const cards = [...document.querySelectorAll('.sp')].filter(a => a.getClientRects().length);
  let notes = 0;
  for (const a of cards) {
    a.querySelector('button').click();
    await nap(0);
    a.querySelectorAll('.nb-all').forEach(b => b.click());
    const n = a.querySelectorAll('.nb .nb-n').length;
    if (!n) wrong.push(`${page}: ${a.querySelector('strong').textContent} has the tag and no note`);
    notes += n;
  }
  return [cards.length, notes, wrong];
}"""
# the notes under “In their own words”: the button shows as many as it says
ALL = """async page => {
  __yg.go(page);
  await nap(100);
  const own = [...document.querySelectorAll('#below .nb-n.nbk')];
  if (!own.length) return [0, []];
  const list = own[0].closest('section'), b = list.querySelector('.nb-all'), says = b ? parseInt(b.textContent.match(/\\d+/)) : own.length;
  b?.click();
  await nap(50);
  const shows = list.querySelectorAll('.nb-n').length;
  return [shows, shows === says ? [] : [`${page}: ${shows} notes, the button says ${says}`]];
}"""
# walks through a picture with one of its buttons, and compares the headings with the notes that belong there
WALK = """async ([address, button, heading, titles]) => {
  __yg.go(address);
  await nap(600);
  const seen = new Set(), wrong = [], b = [...document.querySelectorAll('#ctl button')].find(b => b.textContent === button);
  if (!b) return [`${address}: no button ${button}`];
  for (let i = 0; i < titles.length; i++) {
    b.click();
    await nap(5);
    const e = document.querySelector(heading);
    seen.add(e.textContent);
    if (/undefined|NaN|\\[object/.test(e.parentElement.innerText)) wrong.push(`${address}: broken words: ${e.textContent}`);
  }
  titles.filter(t => !seen.has(t)).forEach(t => wrong.push(`${address}: ${button} never leads to ${t}`));
  return wrong;
}"""


def in_the_data(notes):
    """What is wrong with the notes themselves, without opening a page."""
    wrong, seen = [], set()
    for i, n in enumerate(notes, 1):
        month, day, year, title, text, source, today, address, *more = n
        more = more[0] if more else {}
        where = f"note {i} ({title})"
        if (title, year) in seen:
            wrong.append(f"{where}: twice")
        seen.add((title, year))
        if not (0 <= month <= 12 and 0 <= day <= 31 and (month or not day) and 1850 <= year <= 1990):
            wrong.append(f"{where}: date {year}-{month}-{day}")
        if not text or not source or not more.get("u", "").startswith("https://"):
            wrong.append(f"{where}: no words, no source, or no link")
        if not today and (more.get("s") or more.get("l")):
            wrong.append(f"{where}: sources for a line that is not there")
        if NEVER.search(" ".join([title, text, source, today])):
            wrong.append(f"{where}: a word that must not be shown")
        if re.search(r"““|””|\s[,.;:]|  ", text):
            wrong.append(f"{where}: marks or spaces")
        if more.get("p") and title not in EXCEPT and SECRET.search(" ".join([address, *more.get("c", [])])):
            wrong.append(f"{where}: a protected animal or plant with a place on the map")
    return wrong


async def main():
    part, parts = (int(a) for a in sys.argv[1:3]) if len(sys.argv) > 2 else (0, 1)
    size = sys.argv[3] if len(sys.argv) > 3 else "1366x768"
    theme = sys.argv[4] if len(sys.argv) > 4 else "light"
    notes = json.loads((HERE.parent / "data/d_notes.json").read_text(encoding="utf-8"))["n"]
    dated, placed = [n[3] for n in notes if n[0]], [n[3] for n in notes if len(n) > 8 and n[8].get("p")]
    wrong = in_the_data(notes) if part == 0 else []
    async with guide(size, theme, touch=int(size.split("x")[0]) <= 700) as (page, errors):
        pages = await page.evaluate("__yg.ALL.map(c => c.id)")
        opened = cards = on_cards = on_pages = 0
        for i, n in enumerate(notes, 1):
            if i % parts != part:
                continue
            own = n[7].split(".")[0]
            if own not in pages:
                wrong.append(f"note {i} ({n[3]}): no page {own}")
                continue
            for address in [f"{own}.n{i}"] + [f"day.n{i}"] * bool(n[0]):
                wrong += await page.evaluate(OPEN, [address, i, n[3]])
                opened += 1
        for p in pages[part::parts]:
            tagged, found, trouble = await page.evaluate(TAG, p)
            cards, on_cards = cards + tagged, on_cards + found
            wrong += trouble + (await page.evaluate(LOOK, [p, ".nb"]) if tagged else [])
            shown, trouble = await page.evaluate(ALL, p)
            on_pages += shown
            wrong += trouble + (await page.evaluate(LOOK, [p, ".nb-n"]) if shown else [])
        # the two pictures: the notebook by date with the first part, the map with the last
        if part == 0:
            wrong += await page.evaluate(WALK, ["rangers.2", "Later", ".paper h3", dated])
            wrong += await page.evaluate(LOOK, ["rangers.2", "#stage"])
        if part == parts - 1:
            wrong += await page.evaluate(WALK, ["names.3", "Next note", "#read strong", placed])
            wrong += await page.evaluate(LOOK, ["names.3", "#stage"])
        await go(page, "home")
    print(
        f"{size} {theme}: {len(notes)} notes, {opened} addresses, {cards} cards with {on_cards} notes, {on_pages} notes on pages",
        wrong + errors or "no trouble",
    )
    if wrong or errors:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
