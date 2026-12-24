"""Styles of climbing: every style opens, shows its picture, slips, and climbs again; every path of questions ends with a name;
the descriptions lead back to the picture; nothing is cut off or smaller than 15 pixels.

styles.py [SIZE] [THEME]
"""

import asyncio
import sys

from common import go, guide

LOOK = r"""where => {
  const wrong = [], pane = document.querySelector('#pane');
  if (/undefined|NaN|\[object/.test(pane.innerText)) wrong.push(where + ': broken words');
  for (const e of pane.querySelectorAll('*')) {
    if (!e.offsetWidth || ![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
    if (parseFloat(getComputedStyle(e).fontSize) < 15) wrong.push(`${where}: small letters: ${e.textContent.slice(0, 40)}`);
    const b = e.getBoundingClientRect();
    if (b.left < -1 || b.right > innerWidth + 1) wrong.push(`${where}: wider than the screen: ${e.textContent.slice(0, 40)}`);
  }
  // a canvas that was painted is not one flat color
  for (const cv of pane.querySelectorAll('canvas')) {
    if (!cv.offsetWidth) continue;
    const x = cv.getContext('2d'), seen = new Set();
    for (let i = 1; i < 12; i++) seen.add(x.getImageData((cv.width * i) / 12, (cv.height * i) / 14, 1, 1).data.join());
    if (seen.size < 5) wrong.push(where + ': an empty picture');
  }
  return wrong;
}"""
WORDS = "() => document.querySelector('#pane .t')?.innerText || ''"


async def main(size="1366x768", theme="light"):
    wrong = []
    async with guide(size, theme, touch=int(size.split("x")[0]) <= 700) as (page, errors):
        await go(page, "climbing.2")
        await page.wait_for_timeout(1500)

        async def press(words, wait=200):
            await page.locator("#ctl button, #pane .t button").get_by_text(words, exact=True).first.click()
            await page.wait_for_timeout(wait)

        async def look(where):
            wrong.extend(await page.evaluate(LOOK, where))
            return await page.evaluate(WORDS)

        await look("All four")
        for name in ("Bouldering", "Sport", "Traditional", "Aid"):
            await press(name)
            before = await look(name)
            await press("Slip", 1700)
            after = await look(name + ", after the slip")
            if "caught" not in after and "held" not in after:
                wrong.append(name + ": no result")
            await press("Climb again")
            if await look(name) != before:
                wrong.append(name + ": does not climb again")
        # every path of answers
        await press("Which is it?")
        ends = set()

        async def follow(path):
            await press("Which is it?")
            for answer in path:
                await press(answer)
            words = await look(" > ".join(path) or "first question")
            answers = await page.evaluate(
                "() => [...document.querySelectorAll('#pane .cs-a button')].map(b => b.textContent)"
            )
            if not answers:
                ends.add(next(line for line in words.split("\n") if line.startswith("This is ")))
            for a in answers:
                await follow([*path, a])

        await follow([])
        if len(ends) != 5:
            wrong.append(f"the questions end with {sorted(ends)}")
        # a panel and a description open a style
        await press("All four")
        await page.locator(".cs-p").nth(3).click()
        if "Aid climbing" not in await page.evaluate(WORDS):
            wrong.append("the panel does not open aid climbing")
        n = await page.evaluate("() => document.querySelectorAll('#styles article').length")
        await page.locator("#styles article button").nth(1).click()
        await page.wait_for_timeout(1200)
        if "Sport climbing" not in await page.evaluate(WORDS):
            wrong.append("the description does not open sport climbing")
        print(
            f"styles {size} {theme}: {n} descriptions, {len(ends)} ends;", wrong or "no trouble;", errors or "no errors"
        )


asyncio.run(main(*sys.argv[1:]))
