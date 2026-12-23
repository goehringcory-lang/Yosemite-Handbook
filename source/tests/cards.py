"""The species cards: every group, every card, the tags and the search.

cards.py [SIZE] [THEME]
"""

import asyncio
import sys

from common import go, guide

# what stands on the page now: the groups with the number they say and the cards they show
SHOWN = """() => [...document.querySelectorAll('.sp-kind')].map(k => ({
  name: k.querySelector('h2').textContent,
  says: parseInt(k.querySelector('.sp-head .dim').textContent),
  shows: k.querySelectorAll('.sp').length,
  more: parseInt((k.querySelector('.sp-more')?.textContent || '').replace(/\\D/g, '')) || 0,
  parts: k.querySelectorAll(':scope > h3').length,
}))"""
# opens each card on the page in turn, and tells what is wrong with it
OPEN = """async () => {
  const wrong = [];
  let n = 0;
  for (const a of document.querySelectorAll('.sp')) {
    const name = a.querySelector('strong').textContent;
    a.querySelector('button').click();
    await nap(0);
    const d = a.querySelector('.sp-d');
    n++;
    if (!d) { wrong.push(name + ': did not open'); continue; }
    if (document.querySelectorAll('.sp-d').length > 1) wrong.push(name + ': two cards are open');
    if (d.querySelector('h3').textContent !== name) wrong.push(name + ': opened ' + d.querySelector('h3').textContent);
    if (/undefined|NaN|\\[object/.test(d.innerText)) wrong.push(name + ': broken words');
    if (!d.querySelector('dd, .fact')) wrong.push(name + ': nothing is said about it');
    const wide = d.getBoundingClientRect();
    if (wide.right > innerWidth + 1) wrong.push(name + ': wider than the screen');
  }
  return [n, wrong];
}"""


async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else "1366x768"
    theme = sys.argv[2] if len(sys.argv) > 2 else "light"
    trouble = []
    async with guide(size, theme) as (page, errors):
        phone = int(size.split("x")[0]) <= 700

        async def chips(label):
            return await page.evaluate(
                "l => [...document.querySelectorAll(`[aria-label=${l}] button`)].map(b => b.dataset.value)", label
            )

        async def press(label, value):
            await page.evaluate(
                "([l, v]) => [...document.querySelectorAll(`[aria-label=${l}] button`)].find(b => b.dataset.value === v).click()",
                [label, value],
            )

        # the page as it opens: the pictures of the groups say how many cards there are, and all of them are below
        await go(page, "key")
        tiles = await page.evaluate(
            "[...document.querySelectorAll('.sp-kinds .tile')].map(t => [t.querySelector('strong').textContent, parseInt(t.querySelector('.tx > span').textContent)])"
        )
        every = await page.evaluate("parseInt(document.querySelector('.sp-bar p').textContent)")
        shown = await page.evaluate(SHOWN)
        if sum(n for _, n in tiles[:-1]) != every:
            trouble.append(f"the groups have {sum(n for _, n in tiles[:-1])} cards, and the page says {every}")
        for (name, n), g in zip(tiles, shown, strict=False):
            if g["name"] != name or g["says"] != n or (g["shows"] != n if not phone else g["more"] != n and g["shows"] != n):
                trouble.append(f"{name}: {n} on its picture, below it {g}")

        # each group by its address, and every card in it
        opened = 0
        groups = [v for v in await chips("Group") if v]
        for v, (name, n) in zip(groups, tiles, strict=False):
            await go(page, f"key.{v}")
            g = await page.evaluate(SHOWN)
            if len(g) != 1 or g[0]["name"] != name or g[0]["shows"] != n or not g[0]["parts"]:
                trouble.append(f"key.{v}: {g}")
            count, wrong = await page.evaluate(OPEN)
            opened += count
            trouble += [f"key.{v}: {w}" for w in wrong]
        if opened != every:
            trouble.append(f"{opened} cards opened of {every}")

        # each tag alone and with each group. The numbers must add up
        await go(page, "key")
        for tag in [t for t in await chips("Show") if t]:
            await press("Group", "")
            await press("Show", tag)
            whole = sum(g["shows"] for g in await page.evaluate(SHOWN))
            parts = 0
            for v in groups:
                await press("Group", v)
                parts += sum(g["shows"] for g in await page.evaluate(SHOWN))
            if not whole or whole != parts:
                trouble.append(f"tag {tag}: {whole} cards, and {parts} group by group")

        # a word: a name that has it comes first. A word that nothing has says so
        for word, first in {"owl": "Great Gray Owl", "sequoia": "Giant sequoia", "trout": "Rainbow trout"}.items():
            await go(page, "key")
            await page.fill(".sp-bar input", word)
            name = await page.evaluate("document.querySelector('.sp strong')?.textContent")
            if name != first:
                trouble.append(f"{word}: {name} comes first, and not {first}")
        await page.fill(".sp-bar input", "zzzz")
        if "Nothing matches" not in await page.inner_text("#species"):
            trouble.append("zzzz: does not say that nothing matches")

        # the cards of the subject pages, by their addresses
        for name in ("mammals", "birds", "water", "small", "forest", "plants"):
            await go(page, name)
            count, wrong = await page.evaluate(OPEN)
            opened += count
            trouble += [f"{name}: {w}" for w in wrong]
            address = await page.evaluate("[...document.querySelectorAll('.sp')].at(-1).id")
            await go(page, "home")
            await go(page, address)
            if not await page.evaluate("a => document.getElementById(a)?.classList.contains('open')", address):
                trouble.append(f"{address} does not open its card")
        trouble += errors
    print(f"{every} cards in {len(groups)} groups, {opened} times a card was opened")
    print("troubles:", len(trouble))
    for t in trouble[:40]:
        print("  ", t)


asyncio.run(main())
