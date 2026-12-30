"""The tree of life on “Plants and animals”: a press on the wheel shows a whole group, and never leads past it to one species.

    G=/tmp/handbook.html python3 tree.py [SIZE] [THEME]

In several views it points at places all over the wheel and presses them. What the small window beside the pointer names must
be what opens, and a species may open only where the group in the middle holds it directly. The list beside the wheel must
name every member of a small group, and the numbers of the parts must add up.
"""

import asyncio
import math
import sys

from common import go, guide

VIEWS = "key key.chordata key.mammalia key.rodentia key.carnivora key.mustelidae key.aves key.insecta key.salix key.fungi key.asterales"
STATE = """() => {
  const rows = [...document.querySelectorAll('.tol-down button')].map(b => ({
      name: b.querySelector('strong').textContent, in: b.classList.contains('in'), n: b.querySelector('small')?.textContent }));
  const m = document.querySelector('.tol-now');
  return { name: m.querySelector('h2').textContent, rank: m.querySelector('small')?.textContent || 'Life', rows,
    broken: /undefined|NaN|null|\\[object/.test(document.querySelector('.tol-side').innerText) };
}"""


async def main():
    size = sys.argv[1] if len(sys.argv) > 1 else "1366x768"
    theme = sys.argv[2] if len(sys.argv) > 2 else "light"
    phone = int(size.split("x")[0]) <= 700
    trouble, presses, groups, species = [], 0, 0, 0
    async with guide(size, theme) as (page, errors):
        await page.emulate_media(reduced_motion="reduce")
        for view in VIEWS.split():
            await go(page, view)
            await page.wait_for_timeout(500)
            start = await page.evaluate(STATE)
            number = lambda text: int(text.replace(",", ""))
            direct = {r["name"] for r in start["rows"] if not r["n"] and not r["in"]}
            total = sum(number(r["n"]) if r["n"] else 1 for r in start["rows"] if not r["in"])
            if "species" in start["rank"]:
                says = number(start["rank"].split(", ")[1].split()[0])
                if says != total:
                    trouble.append(f"{view}: says {says} species, and its parts have {total}")
                listed = sum(1 for r in start["rows"] if r["in"] or not r["n"])
                if says <= 60 and listed != says:
                    trouble.append(f"{view}: {says} species, and {listed} are named")
            if start["broken"]:
                trouble.append(f"{view}: broken words")
            for turn in range(0, 24):
                for share in (0.3, 0.5, 0.62, 0.8):
                    # a page that was left is drawn again, so that every press starts from the same view
                    await go(page, view)
                    await page.evaluate("document.querySelector('.tol-wheel').scrollIntoView({ block: 'center' })")
                    box = await page.evaluate(
                        "(() => { const b = document.querySelector('.tol-wheel').getBoundingClientRect(); return [b.x, b.y, b.width, b.height]; })()"
                    )
                    if (await page.evaluate(STATE))["name"] != start["name"]:
                        trouble.append(f"{view}: did not come back")
                        break
                    r = min(box[2], box[3]) / 2 * share
                    a = 2 * math.pi * (turn + 0.37) / 24
                    x, y = round(box[0] + box[2] / 2 + r * math.cos(a)), round(box[1] + box[3] / 2 + r * math.sin(a))
                    named = None
                    if not phone:
                        await page.mouse.move(x, y)
                        named = await page.evaluate(
                            "(() => { const t = document.querySelector('.tol-tip'); return t.hidden ? null : t.querySelector('strong').textContent; })()"
                        )
                    await page.mouse.click(x, y)
                    now = await page.evaluate(STATE)
                    if now["name"] == start["name"]:
                        continue
                    presses += 1
                    if now["rank"] == "Species":
                        species += 1
                        if now["name"] not in direct:
                            trouble.append(f"{view}: a press led past a group to {now['name']}")
                    else:
                        groups += 1
                    if named and now["rank"] == "Species" and named != now["name"]:
                        trouble.append(f"{view}: the window said {named}, and {now['name']} opened")
        trouble += errors
    print(f"{size} {theme}: {presses} presses, {groups} opened a group, {species} a species, {len(trouble)} troubles")
    print("\n".join(trouble[:40]))


asyncio.run(main())
