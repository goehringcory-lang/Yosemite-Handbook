"""The cards of people: every card opens, says something, and fits; the search and the filters answer.

Copy to tests/people.py. people.py [SIZE] [THEME]
"""

import asyncio
import sys

from common import go, guide

OPEN = r"""async () => {
  const wrong = [], cards = [...document.querySelectorAll('#people .sp')];
  for (const a of cards) {
    const name = a.querySelector('strong').textContent;
    a.querySelector('button').click();
    await nap(0);
    const d = document.querySelectorAll('.sp-d');
    if (d.length !== 1) { wrong.push(`${name}: ${d.length} cards are open`); continue; }
    if (d[0].querySelector('h3').textContent !== name) wrong.push(name + ': another card opened');
    if (/undefined|NaN|\[object/.test(d[0].innerText)) wrong.push(name + ': broken words');
    if (!d[0].querySelector('.fact')) wrong.push(name + ': no fact');
    if (d[0].getBoundingClientRect().right > innerWidth + 1) wrong.push(name + ': wider than the screen');
    for (const e of d[0].querySelectorAll('*'))
      if (e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 15) wrong.push(name + ': small letters: ' + e.textContent.slice(0, 40));
  }
  return [cards.length, [...new Set(wrong)]];
}"""


async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else "1366x768"
    theme = sys.argv[2] if len(sys.argv) > 2 else "light"
    async with guide(size, theme, touch=int(size.split("x")[0]) <= 700) as (page, errors):
        await go(page, "lives")
        await page.wait_for_timeout(400)
        # open the groups that show only their first cards
        await page.evaluate("document.querySelectorAll('#people .sp-more').forEach(b => b.click())")
        n, wrong = await page.evaluate(OPEN)
        says = await page.evaluate("__yg.ALL.find(c => c.id === 'lives').cardCount")
        if n != says:
            wrong.append(f"{n} cards on the page, {says} promised")
        await page.locator("#people input").first.fill("photograph")
        await page.wait_for_timeout(500)
        found = await page.locator("#people .sp").count()
        if not 1 < found < n:
            wrong.append(f"search for photograph: {found}")
        print(size, theme, f"{n} cards, {found} for photograph", wrong + errors or "no trouble")
        if wrong or errors:
            sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
