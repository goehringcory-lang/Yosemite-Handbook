"""The three pictures about weeds: every button and every weed answers with a headline of its own, the photographs load, the
meadow walks and fills, and the numbers in the words are those in the data.

weeds.py [SIZE] [THEME]
"""

import asyncio
import json
import sys

from common import HERE, go, guide

DATA = HERE.parent / "data"
HEAD = "() => document.querySelector('#read').innerText.split('\\n')[0]"
WHERE = "k => { for (const c of __yg.ALL) { const i = (c.s || []).findIndex(s => s.k === k); if (i >= 0) return `${c.id}.${i + 1}`; } }"
WORDS = r"""() => {
  const wrong = [], stage = document.querySelector('#view');
  if (/undefined|NaN|\[object/.test(stage.innerText)) wrong.push('broken words');
  for (const e of document.querySelectorAll('#read *, #ctl *, #note, .labels span')) {
    if (!e.offsetWidth || getComputedStyle(e).visibility === 'hidden' || e.closest('.sr')) continue;
    if (![...e.childNodes].some(n => n.nodeType === 3 && n.data.trim())) continue;
    const b = e.getBoundingClientRect(), seg = e.closest('.seg');
    if (!seg && (b.left < -1 || b.right > innerWidth + 1)) wrong.push('over the edge: ' + e.textContent.slice(0, 40));
  }
  return wrong;
}"""


def numbers():
    """What the words say, and what the data say."""
    d = json.loads((DATA / "d_weeds.json").read_text(encoding="utf-8"))
    found = [set(p[6][::2]) for p in d["p"]]
    trails = [f for p, f in zip(d["p"], found) if p[1] == 4]
    cheat = next(i for i, w in enumerate(d["w"]) if w[0] == "Cheatgrass")
    log = sum(entry[4] for entry in d["v"])
    said = {
        "kinds of weeds, 125": len(set().union(*found)) == 125,
        "places, 99": len(d["p"]) == 99,
        "places without weeds, 6, all above 7,400 feet": [p[4] > 7400 for p, f in zip(d["p"], found) if not f]
        == [True] * 6,
        "most kinds, 57": max(map(len, found)) == 57,
        "cheatgrass on 15 of 28 trails": (sum(cheat in f for f in trails), len(trails)) == (15, 28),
        "about 91,600 weeds in the log": round(log, -2) == 91600,
        "June 16 to August 24": (min(e[:2] for e in d["v"]), max(e[:2] for e in d["v"])) == ([6, 16], [8, 24]),
    }
    return [f"the data do not say: {what}" for what, right in said.items() if not right]


async def main(size="1366x768", theme="light"):
    wrong = numbers()
    async with guide(size, theme, touch=int(size.split("x")[0]) <= 700) as (page, errors):

        async def press(words, wait=250):
            await page.locator("#ctl button").get_by_text(words, exact=True).first.click()
            await page.wait_for_timeout(wait)
            wrong.extend(f"{words}: {w}" for w in await page.evaluate(WORDS))
            return await page.evaluate(HEAD)

        async def all_new(names, wait=250):
            heads = [await press(n, wait) for n in names]
            wrong.extend(f"{n}: the headline does not change" for n, h in zip(names, heads) if heads.count(h) > 1)

        async def open_picture(scene):
            await go(page, await page.evaluate(WHERE, scene))
            await page.wait_for_timeout(1500)
            wrong.extend(f"{scene}: {w}" for w in await page.evaluate(WORDS))

        # the map: the weeds with a button, then every weed in the list
        await open_picture("weedmap")
        await all_new(
            ["All weeds", "Cheatgrass", "Bull thistle", "Velvet grass", "Star-thistle", "Blackberry", "Knapweed"]
        )
        for order in ("By type", "By elevation"):
            await press(order)
        weeds = await page.evaluate("""async () => {
              const list = document.querySelector('#ctl select'), wrong = [], photos = [];
              for (const o of [...list.options].slice(1)) {
                list.value = o.value;
                list.dispatchEvent(new Event('change'));
                const [, name, n] = o.textContent.match(/(.*) [(](\\d+)[)]/), photo = document.querySelector('.weedphoto img');
                if (!document.querySelector('#read').innerText.startsWith(`${name}: ${n} of `)) wrong.push(name + ': wrong headline');
                if (photo) photos.push(photo.decode().catch(() => wrong.push(name + ': the photograph does not load')));
                else if (name !== 'Australian brome') wrong.push(name + ': no photograph');
              }
              await Promise.all(photos);
              return wrong;
            }""")
        wrong += weeds
        # the sock: all nine seeds
        await open_picture("weedsock")
        names = await page.evaluate("[...document.querySelectorAll('#ctl .seg button')].map(b => b.textContent)")
        if len(names) != 10:
            wrong.append(f"weedsock: {len(names)} buttons")
        await all_new(names, 650)
        # the meadow: three ways to plant it, a walk to a strip and back, and the days
        await open_picture("weedsummer")
        await page.wait_for_timeout(1500)
        await all_new(["By week", "By place", "By weed"], 500)
        # a full meadow in front of Half Dome makes a large file, an empty picture a small one
        if len(await page.locator("#pane").screenshot()) < 250_000 * min(1, int(size.split("x")[0]) / 1000):
            wrong.append("weedsummer: an empty picture")
        whole = await page.evaluate(HEAD)
        box = await page.locator("#pane canvas").last.bounding_box()
        await page.mouse.click(box["x"] + box["width"] * 0.3, box["y"] + box["height"] * 0.77)
        await page.wait_for_timeout(600)
        if await page.evaluate(HEAD) == whole:
            wrong.append("weedsummer: no walk to a strip")
        if await press("Whole meadow", 600) != whole:
            wrong.append("weedsummer: no way back")
        await page.locator("#ctl input[type=range]").evaluate(
            "e => { e.value = 40; e.dispatchEvent(new Event('input')) }"
        )
        await page.wait_for_timeout(300)
        if not (await page.evaluate(HEAD)).startswith("By July "):
            wrong.append("weedsummer: the date does not answer")
        wrong += errors
    print(f"{size} {theme}:", "no troubles" if not wrong else f"{len(wrong)} troubles")
    for w in wrong:
        print("TROUBLE", w)


asyncio.run(main(*sys.argv[1:]))
